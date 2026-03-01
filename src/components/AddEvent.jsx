import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import sanityClient from "../client.js";
// import "./AddEvent.css";

const AddEvent = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: "",
    registerUrl: "",
    imageFile: null,
    isUpcoming: true,
  });

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData({
      ...formData,
      [name]: files ? files[0] : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const imageAsset = await sanityClient.assets.upload(
      "image",
      formData.imageFile
    );

    await sanityClient.create({
      _type: "event",
      title: formData.title,
      description: formData.description,
      date: new Date(formData.date).toISOString(),
      registerUrl: formData.registerUrl,
      isUpcoming: formData.isUpcoming,
      image: {
        _type: "image",
        asset: { _type: "reference", _ref: imageAsset._id },
      },
    });

    alert("Event Added!");
    navigate("/events");
  };

  return (
    <div className="add-event-page">
      <button onClick={() => navigate("/events")} className="close-btn">
        ✖
      </button>

      <form onSubmit={handleSubmit} className="event-form">
        <h2>Add New Event</h2>

        <input
          name="title"
          placeholder="Event Title"
          onChange={handleChange}
          required
        />

        <textarea
          name="description"
          placeholder="Event Description"
          onChange={handleChange}
          required
        />

        <input
          type="datetime-local"
          name="date"
          onChange={handleChange}
          required
        />

        <input
          type="url"
          name="registerUrl"
          placeholder="Registration Link"
          onChange={handleChange}
        />

        <input
          type="file"
          accept="image/*"
          name="imageFile"
          onChange={handleChange}
          required
        />

        <label>
          <input
            type="checkbox"
            name="isUpcoming"
            defaultChecked
            onChange={(e) =>
              setFormData({ ...formData, isUpcoming: e.target.checked })
            }
          />
          Upcoming Event
        </label>

        <button type="submit" className="submit-btn">
          Add Event
        </button>
      </form>
    </div>
  );
};

export default AddEvent;