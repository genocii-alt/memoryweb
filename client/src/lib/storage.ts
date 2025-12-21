import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_FRONTEND_FORGE_API_URL || "https://api.manus.im";
const API_KEY = import.meta.env.VITE_FRONTEND_FORGE_API_KEY;

interface UploadResponse {
  url: string;
  key: string;
}

export async function storagePut(
  key: string,
  data: Blob | string,
  contentType?: string
): Promise<UploadResponse> {
  try {
    const formData = new FormData();
    formData.append("file", data instanceof Blob ? data : new Blob([data], { type: contentType }));
    formData.append("key", key);

    const response = await axios.post(`${API_BASE_URL}/storage/put`, formData, {
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        "Content-Type": "multipart/form-data",
      },
    });

    return {
      url: response.data.url,
      key: response.data.key,
    };
  } catch (error) {
    console.error("Error uploading to storage:", error);
    throw error;
  }
}

export async function storageGet(key: string, expiresIn?: number): Promise<{ url: string; key: string }> {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/storage/get`,
      { key, expiresIn },
      {
        headers: {
          Authorization: `Bearer ${API_KEY}`,
        },
      }
    );

    return {
      url: response.data.url,
      key: response.data.key,
    };
  } catch (error) {
    console.error("Error getting storage URL:", error);
    throw error;
  }
}
