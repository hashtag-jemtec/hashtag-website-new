import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import sanityClient from "../client.js";
import "./SingleEvent.css";

const SingleEvent = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: "",
    registerUrl: "",
    imageFile: null,
    imageRef: null,
  });

  // Fetch event
  useEffect(() => {
    sanityClient
      .fetch(
        `*[_type=="event" && _id==$id][0]{
          _id,
          title,
          description,
          date,
          registerUrl,
          image{asset->{_id,url}}
        }`,
        { id }
      )
      .then((data) => {
        setEvent(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [id]);

  // Delete
  const handleDelete = async () => {
    const password = prompt("Enter password to delete event:");
    if (password !== import.meta.env.VITE_ADD_BLOG_PASSWORD) {
      alert("Wrong password!");
      return;
    }

    await sanityClient.delete(event._id);
    alert("Event deleted!");
    navigate("/events");
  };

  // Start Edit
  const handleEdit = () => {
    const password = prompt("Enter password to edit event:");
    if (password !== import.meta.env.VITE_ADD_BLOG_PASSWORD) {
      alert("Wrong password!");
      return;
    }

    setFormData({
      title: event.title,
      description: event.description,
      date: event.date?.slice(0, 16),
      registerUrl: event.registerUrl || "",
      imageFile: null,
      imageRef: event.image?.asset?._id || null,
    });

    setIsEditing(true);
  };

  // Update
  const handleUpdate = async (e) => {
    e.preventDefault();

    let image = null;

    if (formData.imageFile) {
      const uploaded = await sanityClient.assets.upload(
        "image",
        formData.imageFile
      );

      image = {
        _type: "image",
        asset: { _type: "reference", _ref: uploaded._id },
      };
    } else if (formData.imageRef) {
      image = {
        _type: "image",
        asset: { _type: "reference", _ref: formData.imageRef },
      };
    }

    await sanityClient
      .patch(event._id)
      .set({
        title: formData.title,
        description: formData.description,
        date: new Date(formData.date).toISOString(),
        registerUrl: formData.registerUrl,
        image,
      })
      .commit();

    alert("Event updated!");
    setIsEditing(false);
    window.location.reload();
  };

  if (loading) return <div>Loading...</div>;
  if (!event) return <div>No event found.</div>;

 return (
  <div className="single-event-page">
    <div className="single-event-container">

      <button onClick={() => navigate("/events")} className="close-btn">
        ✖
      </button>

      {isEditing ? (
        <form onSubmit={handleUpdate} className="edit-event-form">
          <h2>Edit Event</h2>

          <input
            type="text"
            value={formData.title}
            onChange={(e) =>
              setFormData({ ...formData, title: e.target.value })
            }
            required
          />

          <textarea
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
            required
          />

          <input
            type="datetime-local"
            value={formData.date}
            onChange={(e) =>
              setFormData({ ...formData, date: e.target.value })
            }
            required
          />

          <input
            type="url"
            value={formData.registerUrl}
            onChange={(e) =>
              setFormData({ ...formData, registerUrl: e.target.value })
            }
          />

          {formData.imageRef && !formData.imageFile && (
            <img
              src={event.image.asset.url}
              alt="Current"
              className="single-event-image"
            />
          )}

          <input
            type="file"
            accept="image/*"
            onChange={(e) =>
              setFormData({ ...formData, imageFile: e.target.files[0] })
            }
          />

          <button type="submit">Update Event</button>
        </form>
      ) : (
        <>
          <h1 className="single-event-title">{event.title}</h1>
          <p className="single-event-date">
            {new Date(event.date).toLocaleString()}
          </p>

          {event.image?.asset?.url && (
            <img
              src={event.image.asset.url}
              alt={event.title}
              className="single-event-image"
            />
          )}

          <p className="single-event-description">
            {event.description}
          </p>

          {event.registerUrl && (
            <a
              href={event.registerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="register-btn"
            >
              Register
            </a>
          )}

          <div className="event-actions">
            <button onClick={handleEdit}>✏️ Edit</button>
            <button onClick={handleDelete}>🗑️ Delete</button>
          </div>
        </>
      )}
    </div>
  </div>
);
};

export default SingleEvent;