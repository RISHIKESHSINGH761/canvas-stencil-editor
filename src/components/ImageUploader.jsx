import React from "react";
import { useDispatch } from "react-redux";
import { setImageSrc, resetTransform } from "../store/imageSlice";

export default function ImageUploader() {
  const dispatch = useDispatch();

  const onFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      dispatch(setImageSrc(reader.result));
    };
    reader.readAsDataURL(file);
  };

  const handleReset = () => {
    dispatch(resetTransform());
  };

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
      <label style={{
        padding: "8px 16px",
        backgroundColor: "#4A90E2",
        color: "#ffffff",
        borderRadius: "6px",
        fontSize: "14px",
        fontWeight: "500",
        cursor: "pointer",
        transition: "background-color 0.2s"
      }}>
        Upload Image
        <input
          type="file"
          accept="image/*"
          onChange={onFile}
          style={{ display: "none" }}
        />
      </label>
      <button
        onClick={handleReset}
        style={{
          padding: "8px 16px",
          backgroundColor: "#f0f0f0",
          color: "#333",
          borderRadius: "6px",
          fontSize: "14px",
          fontWeight: "500",
          transition: "background-color 0.2s"
        }}
      >
        Reset
      </button>
    </div>
  );
}