"use client";

import { useState } from "react";
import type { Report } from "@/lib/db";
import { HiOutlineTrash, HiChevronDown } from "react-icons/hi";
import { styles } from "@/lib/styles";

interface ReportListProps {
  reports: Report[];
}

function formatDate(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function ReportList({ reports: initialReports }: ReportListProps) {
  const [reports, setReports] = useState(initialReports);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const handleDelete = async (id: number) => {
    if (!confirm("この日報を削除しますか？")) return;

    setDeletingId(id);
    try {
      const response = await fetch(`/api/reports/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setReports((prev) => prev.filter((r) => r.id !== id));
      } else {
        alert("削除に失敗しました");
      }
    } catch (error) {
      console.error("Delete error:", error);
      alert("削除に失敗しました");
    } finally {
      setDeletingId(null);
    }
  };

  const toggleExpand = (id: number) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="space-y-4">
      {reports.map((report) => (
        <div
          key={report.id}
          className={styles.card}
        >
          <div
            className="flex cursor-pointer items-center justify-between p-4"
            onClick={() => toggleExpand(report.id)}
          >
            <div className="flex-1">
              <h3 className="font-medium text-zinc-900 dark:text-zinc-100">
                {report.title || "無題の日報"}
              </h3>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                {formatDate(report.created_at)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(report.id);
                }}
                disabled={deletingId === report.id}
                className="rounded p-1 text-zinc-400 hover:bg-zinc-100 hover:text-red-500 disabled:opacity-50 dark:hover:bg-zinc-800"
              >
                <HiOutlineTrash className="h-5 w-5" />
              </button>
              <HiChevronDown
                className={`h-5 w-5 text-zinc-400 transition-transform ${
                  expandedId === report.id ? "rotate-180" : ""
                }`}
              />
            </div>
          </div>

          {expandedId === report.id && (
            <div className="border-t border-zinc-200 p-4 dark:border-zinc-800">
              <pre className="whitespace-pre-wrap text-sm text-zinc-700 dark:text-zinc-300">
                {report.content}
              </pre>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
