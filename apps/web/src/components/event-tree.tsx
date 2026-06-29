import { FileNode, FolderNode, OrganizerEvent, CATEGORY_FOLDER_NAMES } from "@/types/organizer";
import { useMemo } from "react";

interface FileTreeViewProps {
  events: OrganizerEvent[];
}

function renderTree(tree: (FolderNode | FileNode)[]): React.ReactNode {
  return (
    <ul className="font-mono text-sm">
      {tree.map((node, idx) => {
        const key = node.id || `${node.name}-${idx}`;
        if ("children" in node) {
          const folderName = CATEGORY_FOLDER_NAMES[node.name as keyof typeof CATEGORY_FOLDER_NAMES] || node.name;
          return (
            <li key={key} className="ml-4">
              <span className="text-blue-600 dark:text-blue-400">📁 {folderName}</span>
              {node.children && renderTree(node.children)}
            </li>
          );
        }

        return (
          <li key={key} className="ml-8 flex items-center gap-2">
            <span className="text-green-600 dark:text-green-400">✓</span>
            <span className="text-gray-700 dark:text-gray-300">📄 {node.name}</span>
          </li>
        );
      })}
    </ul>
  );
}

export function EventTreeView({ events }: FileTreeViewProps) {
  const treeData = useMemo(() => {
    const folders: FolderNode[] = [];
    events.forEach((e) => {
      if (e.type === "folder-created") {
        const p = e.payload as Record<string, string>;
        const folder: FolderNode = {
          id: `folder-${Date.now()}-${Math.random()}`,
          name: p.folderName || (p.path ? p.path.split("/").pop() || "folder" : "folder"),
          relativePath: p.path || "",
          children: [],
          status: "created",
        };
        folders.push(folder);
      } else if (e.type === "file-move-completed") {
        const p = e.payload as Record<string, string>;
        const file: FileNode = {
          id: (p.fileId as string) || `file-${Date.now()}-${Math.random()}`,
          name: (p.fileName as string) || "unknown",
          extension: p.fileName ? p.fileName.split(".").pop() || "" : "",
          absolutePath: (p.sourcePath as string) || "",
          relativePath: p.targetPath
            ? p.targetPath.replace(/^.*?[/\\](Videos|Audio|Images|Documents|Archives|Other)[/\\]/, "")
            : "",
          category: ((p.category as string) as FileCategory) || "other",
          size: (p.size as number) || 0,
          status: "done",
        };

        const categoryName = p.category
          ? CATEGORY_FOLDER_NAMES[p.category as keyof typeof CATEGORY_FOLDER_NAMES]
          : "Unknown";
        const parentFolder = folders.find((f) => f.name === categoryName);
        if (parentFolder) {
          parentFolder.children.push(file);
        }
      }
    });
    return folders;
  }, [events]);

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-lg border border-gray-200 dark:border-zinc-800 p-4">
      <h3 className="text-lg font-semibold mb-3 text-gray-900 dark:text-gray-100">
        Live Organization Tree
      </h3>
      {treeData.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-400 italic">No folders or files organized yet.</p>
      ) : (
        renderTree(treeData)
      )}
    </div>
  );
}

type FileCategory = "video" | "audio" | "image" | "document" | "archive" | "other";
