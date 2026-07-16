import { useEffect, useState } from "react";
import { settingsService } from "../api/services";

export default function Terms() {
  const [content, setContent] = useState("");
  useEffect(() => {
    settingsService.get().then((r) => setContent(r.data.terms_conditions || "")).catch(() => {});
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-4xl font-extrabold">Terms & Conditions</h1>
      <div className="mt-6 card p-8 text-slate-600 dark:text-slate-300">
        {content ? (
          <p className="whitespace-pre-line">{content}</p>
        ) : (
          <p>
            By applying through this website you agree to the processing of your personal data for recruitment purposes.
            Applications are stored in our database and may be synchronized with our Recruitment Management Software.
            We strive to keep all information accurate and secure.
          </p>
        )}
      </div>
    </div>
  );
}
