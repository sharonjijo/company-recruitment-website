import { useEffect, useState } from "react";
import { settingsService } from "../api/services";

export default function Privacy() {
  const [content, setContent] = useState("");
  useEffect(() => {
    settingsService.get().then((r) => setContent(r.data.privacy_policy || "")).catch(() => {});
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-4xl font-extrabold">Privacy Policy</h1>
      <div className="mt-6 card p-8 text-slate-600 dark:text-slate-300">
        {content ? (
          <p className="whitespace-pre-line">{content}</p>
        ) : (
          <p>
            We respect your privacy. Candidate information collected through this website is stored securely and used
            solely for recruitment purposes. We synchronize data with our Recruitment Management Software only with
            appropriate safeguards. We do not sell your data. For questions, contact our HR team.
          </p>
        )}
      </div>
    </div>
  );
}
