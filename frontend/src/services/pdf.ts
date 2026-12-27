export interface PDFUploadResponse {
  success: boolean;
  filename: string;
  total_pages: number;
  extracted_text: string;
  pages: {
    page: number;
    text: string;
  }[];
}

export async function uploadPDF(file: File): Promise<PDFUploadResponse> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch("/api/pdf/upload", {
    method: "POST",
    body: formData,
  });

  const data = await response.json().catch(() => null);

  if (!data) {
    throw new Error(
      `Could not reach the CANYET backend (status ${response.status}). Check that uvicorn is running on port 8000.`
    );
  }

  if (!response.ok) {
    throw new Error(data.detail || "PDF upload failed.");
  }

  return data as PDFUploadResponse;
}