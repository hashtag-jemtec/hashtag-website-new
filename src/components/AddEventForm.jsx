import React, { useState } from "react";
import sanityClient from "../client";
import "./AddEventForm.css";

const AddEventForm = ({ onEventAdded }) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [isUpcoming, setIsUpcoming] = useState(false);
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (password !== import.meta.env.VITE_ADD_BLOG_PASSWORD) {
      setMessage("❌ Wrong password!");
      return;
    }

    if (!imageFile) {
      setMessage("❌ Please select an image!");
      return;
    }

    setIsUploading(true);

    try {
      // Upload image to Sanity
      const imageAsset = await sanityClient.assets.upload(
        "image",
        imageFile,
        {
          contentType: imageFile.type,
          filename: imageFile.name,
        }
      );

      // Create event document
      await sanityClient.create({
        _type: "event",
        title,
        description,
        date,
        isUpcoming,
        image: {
          _type: "image",
          asset: {
            _type: "reference",
            _ref: imageAsset._id,
          },
        },
      });

      setMessage("✅ Event added successfully!");

      // Reset form
      setTitle("");
      setDescription("");
      setDate("");
      setImageFile(null);
      setIsUpcoming(false);
      setPassword("");

      if (onEventAdded) onEventAdded();
    } catch (err) {
      console.error(err);
      setMessage("⚠️ Error adding event.");
    }

    setIsUploading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="add-blog-form">
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Event Title"
        required
      />

      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Event Description"
        required
      />

      <label>Event Date:</label>
      <input
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        required
      />

      <label>Event Image:</label>
      <input
        type="file"
        accept="image/*"
        onChange={(e) => setImageFile(e.target.files[0])}
        required
      />

      <label style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <input
          type="checkbox"
          checked={isUpcoming}
          onChange={(e) => setIsUpcoming(e.target.checked)}
        />
        Mark as Upcoming Event
      </label>

      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Enter Password"
        required
      />

      <button type="submit" disabled={isUploading}>
        {isUploading ? "Uploading..." : "Add Event"}
      </button>

      <p>{message}</p>
    </form>
  );
};

export default AddEventForm;