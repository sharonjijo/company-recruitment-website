import json

import requests

from integrations.models import RMSConfig, SyncLog


class RMSClientError(Exception):
    pass


class RMSClient:
    """Client for synchronizing candidate data with the Recruitment Management Software.

    In production this performs real HTTP calls to the configured RMS endpoint.
    When no RMS URL is configured it runs in a safe mock mode (useful for development)
    so the full synchronization pipeline can be exercised without an external system.
    """

    def __init__(self, config: RMSConfig):
        self.config = config

    def _headers(self):
        headers = {"Content-Type": "application/json"}
        if self.config.sync_token:
            headers["Authorization"] = f"Bearer {self.config.sync_token}"
        elif self.config.client_id and self.config.client_secret:
            import base64

            token = base64.b64encode(
                f"{self.config.client_id}:{self.config.client_secret}".encode()
            ).decode()
            headers["Authorization"] = f"Basic {token}"
        return headers

    def _endpoint(self, path):
        base = self.config.rms_url.rstrip("/")
        return f"{base}/{path.lstrip('/')}"

    def test_connection(self, timeout=10):
        if not self.config.rms_url:
            # Mock mode: connection always succeeds.
            return {"connected": True, "mock": True, "message": "Mock RMS connection (no URL configured)."}

        try:
            resp = requests.get(self._endpoint("api/health/"), headers=self._headers(), timeout=timeout)
            return {
                "connected": resp.status_code < 400,
                "status_code": resp.status_code,
                "message": resp.text[:500],
            }
        except requests.RequestException as e:
            return {"connected": False, "message": str(e)}

    def sync_candidate(self, candidate, action="create", timeout=15):
        """Sync a single candidate. Returns the RMS id."""
        payload = {
            "unique_id": candidate.unique_id,
            "first_name": candidate.first_name,
            "last_name": candidate.last_name,
            "email": candidate.email,
            "phone": candidate.phone,
            "gender": candidate.gender,
            "date_of_birth": candidate.date_of_birth.isoformat() if candidate.date_of_birth else None,
            "address": candidate.address,
            "city": candidate.city,
            "state": candidate.state,
            "country": candidate.country,
            "qualification": candidate.qualification,
            "experience": candidate.experience,
            "skills": candidate.skills,
            "linkedin": candidate.linkedin,
            "github": candidate.github,
            "portfolio": candidate.portfolio,
            "cover_letter": candidate.cover_letter,
            "applying_job": candidate.applying_job.title if candidate.applying_job else None,
            "department": candidate.applying_job.department.name if candidate.applying_job and candidate.applying_job.department else None,
            "status": candidate.status,
            "company_id": self.config.company_id,
            "resume": candidate.resume.url if candidate.resume and candidate.resume.file else None,
        }

        if not self.config.rms_url:
            # Mock RMS: simulate a successful sync with a generated id.
            rms_id = f"RMS-{candidate.unique_id[:12].upper()}"
            SyncLog.objects.create(
                candidate=candidate, status="success", action=action,
                request_payload=json.dumps(payload), response_payload=json.dumps({"id": rms_id}),
                rms_id=rms_id,
            )
            return rms_id

        try:
            resp = requests.post(
                self._endpoint("api/candidates/"),
                json=payload,
                headers=self._headers(),
                timeout=timeout,
            )
            if resp.status_code >= 400:
                SyncLog.objects.create(
                    candidate=candidate, status="failed", action=action,
                    request_payload=json.dumps(payload), error=resp.text[:1000],
                )
                raise RMSClientError(f"RMS returned {resp.status_code}: {resp.text[:300]}")
            data = resp.json() if resp.content else {}
            rms_id = str(data.get("id") or data.get("rms_id") or "")
            SyncLog.objects.create(
                candidate=candidate, status="success", action=action,
                request_payload=json.dumps(payload),
                response_payload=resp.text[:1000], rms_id=rms_id,
            )
            return rms_id
        except requests.RequestException as e:
            SyncLog.objects.create(
                candidate=candidate, status="failed", action=action,
                request_payload=json.dumps(payload), error=str(e),
            )
            raise RMSClientError(str(e))
