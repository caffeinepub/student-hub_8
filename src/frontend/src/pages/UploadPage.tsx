import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Eye,
  FileText,
  FolderOpen,
  Image,
  Loader2,
  Trash2,
  Upload,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";
import { ExternalBlob } from "../backend";
import { useAddFile, useDeleteFile, useGetFiles } from "../hooks/useQueries";

export default function UploadPage() {
  const { data: files, isLoading } = useGetFiles();
  const addFile = useAddFile();
  const deleteFile = useDeleteFile();

  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback(
    async (fileList: FileList | null) => {
      if (!fileList || fileList.length === 0) return;
      const file = fileList[0];
      const allowed =
        file.type.startsWith("image/") || file.type === "application/pdf";
      if (!allowed) {
        toast.error("Only PDFs and images are allowed.");
        return;
      }
      setUploadProgress(0);
      try {
        const bytes = new Uint8Array(await file.arrayBuffer());
        const blob = ExternalBlob.fromBytes(bytes).withUploadProgress((pct) =>
          setUploadProgress(pct),
        );
        await addFile.mutateAsync({
          blob,
          fileName: file.name,
          fileType: file.type,
        });
        toast.success(`"${file.name}" uploaded successfully!`);
      } catch {
        toast.error("Upload failed. Please try again.");
      } finally {
        setUploadProgress(null);
      }
    },
    [addFile],
  );

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleDelete = async (blobId: any, fileName: string) => {
    const key = blobId.getDirectURL();
    setDeletingId(key);
    try {
      await deleteFile.mutateAsync(blobId);
      toast.success(`"${fileName}" deleted.`);
    } catch {
      toast.error("Delete failed.");
    } finally {
      setDeletingId(null);
    }
  };

  const isUploading = uploadProgress !== null;

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold text-foreground">Upload Resources</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Share PDFs and images with your community
        </p>
      </div>

      {/* Drop zone */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => !isUploading && fileInputRef.current?.click()}
        data-ocid="upload.dropzone"
        className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-colors ${
          isDragging
            ? "border-primary bg-primary/5"
            : "border-border bg-card hover:border-primary/50 hover:bg-primary/5"
        } ${isUploading ? "pointer-events-none" : ""}`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf,image/*"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
        {isUploading ? (
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-10 h-10 text-primary animate-spin" />
            <p className="text-sm font-medium text-foreground">
              Uploading… {uploadProgress}%
            </p>
            <div className="w-48 h-2 bg-secondary rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Upload className="w-7 h-7 text-primary" />
            </div>
            <div>
              <p className="font-semibold text-foreground">
                Drag &amp; drop PDFs or images
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                or click to browse files
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="rounded-full"
              data-ocid="upload.upload_button"
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
            >
              Browse Files
            </Button>
          </div>
        )}
      </motion.div>

      {/* File list */}
      <div>
        <h2 className="font-bold text-foreground mb-3">My Files</h2>
        {isLoading ? (
          <div className="space-y-2" data-ocid="upload.loading_state">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-16 rounded-xl" />
            ))}
          </div>
        ) : !files || files.length === 0 ? (
          <div
            className="bg-card border border-border rounded-xl p-8 text-center"
            data-ocid="upload.empty_state"
          >
            <FolderOpen className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">
              No files uploaded yet.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <AnimatePresence>
              {files.map((file, i) => {
                const isPDF =
                  file.fileType === "application/pdf" ||
                  file.fileType.includes("pdf");
                const isDeleting = deletingId === file.blobId.getDirectURL();
                return (
                  <motion.div
                    key={file.fileName + file.uploadDate}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ delay: i * 0.04 }}
                    className="bg-card border border-border rounded-xl px-4 py-3 flex items-center gap-3 shadow-card"
                    data-ocid={`upload.file.item.${i + 1}`}
                  >
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center ${isPDF ? "bg-red-50" : "bg-blue-50"}`}
                    >
                      {isPDF ? (
                        <FileText className="w-4 h-4 text-red-500" />
                      ) : (
                        <Image className="w-4 h-4 text-primary" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-foreground truncate">
                        {file.fileName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {file.fileType} · {file.uploadDate}
                      </p>
                    </div>
                    <div className="flex gap-1.5 shrink-0">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-primary hover:bg-primary/10"
                        data-ocid={`upload.file.view_button.${i + 1}`}
                        onClick={() =>
                          window.open(file.blobId.getDirectURL(), "_blank")
                        }
                        title="View file"
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-destructive hover:bg-destructive/10"
                        data-ocid={`upload.file.delete_button.${i + 1}`}
                        disabled={isDeleting}
                        onClick={() => handleDelete(file.blobId, file.fileName)}
                        title="Delete file"
                      >
                        {isDeleting ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
