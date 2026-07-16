import json

from django.http import Http404, HttpResponse
from django.shortcuts import get_object_or_404, render
from django.views.decorators.csrf import csrf_exempt

from externalsites.models import ExternalSite


def _site_or_404(company_id):
    site = get_object_or_404(ExternalSite, company_id=company_id)
    if not site.is_active:
        raise Http404("This application form is no longer available.")
    return site


APPLY_FIELDS = [
    ("first_name", "First Name", "text", True),
    ("last_name", "Last Name", "text", True),
    ("email", "Email", "email", True),
    ("phone", "Phone", "text", True),
    ("gender", "Gender", "select", True, [("", "Select..."), ("male", "Male"), ("female", "Female"), ("other", "Other"), ("prefer_not", "Prefer Not To Say")]),
    ("date_of_birth", "Date of Birth", "date", True),
    ("address", "Address", "text", True),
    ("city", "City", "text", True),
    ("state", "State", "text", True),
    ("country", "Country", "text", True),
    ("qualification", "Highest Qualification", "text", True),
    ("experience", "Years of Experience", "number", True),
    ("skills", "Skills", "text", True),
    ("linkedin", "LinkedIn", "url", False),
    ("github", "GitHub", "url", False),
    ("portfolio", "Portfolio", "url", False),
    ("cover_letter", "Cover Letter", "textarea", False),
]


def hosted_apply(request, company_id):
    site = _site_or_404(company_id)
    ctx = {
        "site": site,
        "fields": APPLY_FIELDS,
        "api_base": _api_base(request),
        "source_website": site.source_website,
    }
    return render(request, "externalsites/apply.html", ctx)


def hosted_embed(request, company_id):
    site = _site_or_404(company_id)
    ctx = {
        "site": site,
        "fields": APPLY_FIELDS,
        "api_base": _api_base(request),
        "source_website": site.source_website,
        "embed": True,
    }
    return render(request, "externalsites/apply.html", ctx)


def _api_base(request):
    return f"{request.scheme}://{request.get_host()}"


@csrf_exempt
def widget_js(request, company_id):
    site = _site_or_404(company_id)
    config = {
        "company_id": site.company_id,
        "name": site.name,
        "api_base": _api_base(request),
        "apply_url": f"{_api_base(request)}/api/candidates/apply/",
        "source_website": site.source_website,
        "primary_color": site.primary_color,
        "success_message": site.success_message,
    }
    js = WIDGET_TEMPLATE % {
        "config": json.dumps(config),
    }
    return HttpResponse(js, content_type="application/javascript")


WIDGET_TEMPLATE = r"""
(function () {
  var CONFIG = %s;
  function inject() {
    var mount = document.getElementById("rms-job-form");
    if (!mount) return;
    mount.innerHTML = '';
    var style = document.createElement("style");
    style.textContent = "#rms-job-form .ef-field{margin-bottom:12px}#rms-job-form label{display:block;font-size:13px;font-weight:600;margin-bottom:4px}#rms-job-form input,#rms-job-form select,#rms-job-form textarea{width:100%%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:14px}#rms-job-form button{background:__PRIMARY__;color:#fff;border:0;padding:10px 16px;border-radius:8px;font-weight:600;cursor:pointer}#rms-job-form .ef-msg{margin-top:10px;font-size:13px}#rms-job-form .ef-err{color:#dc2626}#rms-job-form .ef-ok{color:#16a34a}";
    style.textContent = style.textContent.replace("__PRIMARY__", CONFIG.primary_color);
    document.head.appendChild(style);

    var fields = ["first_name","last_name","email","phone","gender","date_of_birth","address","city","state","country","qualification","experience","skills","linkedin","github","portfolio","cover_letter"];
    fields.forEach(function (f) {
      var wrap = document.createElement("div");
      wrap.className = "ef-field";
      var label = document.createElement("label");
      label.textContent = f.replace("_", " ");
      label.setAttribute("for", "ef-" + f);
      var el;
      if (f === "gender") {
        el = document.createElement("select");
        [["", "Select..."],["male","Male"],["female","Female"],["other","Other"],["prefer_not","Prefer Not To Say"]].forEach(function (o){var op=document.createElement("option");op.value=o[0];op.textContent=o[1];el.appendChild(op);});
      } else if (f === "cover_letter") {
        el = document.createElement("textarea");
      } else {
        el = document.createElement("input");
        var t = "text";
        if (f === "email") t="email"; else if (f==="phone") t="tel"; else if (f==="date_of_birth") t="date"; else if (f==="experience") t="number"; else if (["linkedin","github","portfolio"].indexOf(f)>-1) t="url";
        el.type = t;
      }
      el.id = "ef-" + f;
      el.name = f;
      wrap.appendChild(label);
      wrap.appendChild(el);
      mount.appendChild(wrap);
    });

    var btn = document.createElement("button");
    btn.textContent = "Submit Application";
    btn.type = "button";
    mount.appendChild(btn);

    var msg = document.createElement("div");
    msg.className = "ef-msg";
    mount.appendChild(msg);

    btn.addEventListener("click", function () {
      msg.textContent = "Submitting...";
      msg.className = "ef-msg";
      var payload = {};
      fields.forEach(function (f) { payload[f] = (document.getElementById("ef-" + f).value || "").trim(); });
      payload.source_website = CONFIG.source_website;
      fetch(CONFIG.apply_url, {method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify(payload), credentials:"include"})
      .then(function(r){
        if (!r.ok) return r.json().then(function(e){ throw e; });
        msg.textContent = CONFIG.success_message || "Application submitted!";
        msg.className = "ef-msg ef-ok";
        mount.querySelectorAll("input,select,textarea,button").forEach(function(n){ n.disabled = true; });
      }).catch(function(e){
        var txt = (e && e.detail) ? (typeof e.detail === "string" ? e.detail : JSON.stringify(e.detail)) : "Submission failed. Please try again.";
        msg.textContent = txt;
        msg.className = "ef-msg ef-err";
      });
    });
  }
  if (document.readyState !== "loading") inject();
  else document.addEventListener("DOMContentLoaded", inject);
})();
"""
