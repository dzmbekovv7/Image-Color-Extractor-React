import React, { useState } from "react";
import { motion } from "framer-motion";
import { Upload, Image as ImageIcon, X } from "lucide-react";

export default function App() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [colors, setColors] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      setPreview(URL.createObjectURL(selected));
      setColors([]);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);

    const formData = new FormData();
    formData.append("image", file);

    try {
      const res = await fetch("https://image-color-extractor-flask.onrender.com/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      setColors(data.colors || []);
    } catch (err) {
      console.error("Upload failed:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = () => {
    setFile(null);
    setPreview(null);
    setColors([]);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
      <motion.div
        className="w-full max-w-lg bg-white shadow-lg rounded-2xl p-6 flex flex-col items-center"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <ImageIcon className="w-6 h-6 text-indigo-500" />
          Извлечение цветов
        </h1>

        {/* Если нет картинки → показать загрузку */}
        {!preview && (
          <label className="w-full border-2 border-dashed border-gray-300 rounded-xl p-6 text-center cursor-pointer hover:border-indigo-400 transition">
            <Upload className="w-10 h-10 mx-auto text-gray-400" />
            <p className="text-gray-500 mt-2">
              Перетащи изображение или нажми
            </p>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              hidden
            />
          </label>
        )}

        {/* Превью + кнопка удалить */}
        {preview && (
          <div className="relative w-full mt-4">
            <motion.img
              src={preview}
              alt="preview"
              className="w-full max-h-64 object-contain rounded-xl"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            />
            <button
              onClick={handleRemove}
              className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full shadow hover:bg-red-600 transition"
              title="Удалить изображение"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Кнопка загрузки (если файл выбран, но ещё нет цветов) */}
        {file && colors.length === 0 && (
          <button
            onClick={handleUpload}
            className="mt-4 px-6 py-2 bg-indigo-500 text-white rounded-xl hover:bg-indigo-600 transition disabled:opacity-50"
            disabled={loading}
          >
            {loading ? "Обработка..." : "Загрузить и извлечь"}
          </button>
        )}

        {/* Палитра */}
        {colors.length > 0 && (
          <motion.div
            className="grid grid-cols-2 sm:grid-cols-5 gap-4 mt-6 w-full"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {colors.map((c, idx) => (
              <div
                key={idx}
                className="flex flex-col items-center"
              >
                <div
                  className="h-16 w-full rounded-xl shadow-md border"
                  style={{ backgroundColor: c }}
                  title={c}
                />
                <span className="mt-2 text-sm font-mono text-gray-700">
                  {c}
                </span>
              </div>
            ))}
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
