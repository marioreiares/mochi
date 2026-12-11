import { useState } from "react";

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2 MB

export default function AvatarUploader({ onUpload, label = "Foto de perfil", id = "avatar-file" }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [selectedFileName, setSelectedFileName] = useState("");

  const handleFileChange = async (event) => {
    const file = event.target.files[0];

    if (!file) return;

    setError("");

    if (!file.type.startsWith("image/")) {
      setError("El archivo debe ser una imagen");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("La imagen no puede superar los 2 MB");
      return;
    }

    const formData = new FormData();

    formData.append("file", file);
    formData.append(
      "upload_preset",
      import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET,
    );

    setUploading(true);

    try {
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${
          import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
        }/image/upload`,
        {
          method: "POST",
          body: formData,
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || "No se pudo subir la imagen");
      }

      onUpload(data.secure_url);
      setSelectedFileName(file.name);
    } catch (err) {
      setSelectedFileName("");
      setError(err.message || "No se pudo subir la imagen");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

    return (
      <div>
        <label
          htmlFor={id}
          className="mb-1.5 block text-sm font-medium text-slate-700"
        >
          {label}
        </label>

        <input
          id={id}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          disabled={uploading}
          className="sr-only"
        />
        <label
          htmlFor={id}
          className={`flex w-full items-center rounded-xl border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-600 ${
            uploading ? "cursor-not-allowed opacity-50" : "cursor-pointer"
          }`}
        >
          <span className="mr-2.5 shrink-0 whitespace-nowrap rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-800 transition hover:bg-brand-100">
            Elegir imagen
          </span>
          <span className="min-w-0 truncate text-slate-500">
            {selectedFileName || "Sin imagen"}
          </span>
        </label>

        <p className="mt-2 text-xs text-slate-400">
          JPG, PNG o WebP. Máximo 2 MB.
        </p>

        {uploading && (
          <p className="mt-2 text-sm text-brand-800">Subiendo imagen...</p>
        )}

        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      </div>
    );
  };
