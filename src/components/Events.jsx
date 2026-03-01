import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import sanityClient from "../client.js";
import AddEventForm from "./AddEventForm";
import "./Events.css";

const EventCard = ({ event }) => (
  <Link to={`/events/${event._id}`} className="event-card-link">
    <div className="event-card">
      <div className="event-card-header">
        <div className="window-dots">
          <span></span>
          <span></span>
          <span></span>
        </div>
        <div className="event-file-name">{event.title}</div>
      </div>

      {event.imageUrl && (
        <div className="event-image-container">
          <img
            src={event.imageUrl}
            alt={event.title}
            className="event-image"
          />
        </div>
      )}

      <div className="event-card-body">
        <p className="event-description">{event.description}</p>
        <div className="event-read-more">View Details</div>
      </div>
    </div>
  </Link>
);

const Events = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const isAdmin = localStorage.getItem("isAdmin") === "true";

  const fetchEvents = () => {
    setLoading(true);

    sanityClient
      .fetch(
        `*[_type=="event"] | order(date desc){
          _id,
          title,
          description,
          "imageUrl": image.asset->url,
          date
        }`
      )
      .then((data) => {
        setEvents(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleAdminAccess = () => {
    const pass = prompt("Enter Admin Password:");

    if (pass === import.meta.env.VITE_ADD_BLOG_PASSWORD) {
      localStorage.setItem("isAdmin", "true");
      alert("Admin Access Granted!");
      window.location.reload();
    } else {
      alert("Wrong password");
    }
  };

  /* ================= SPLIT EVENTS ================= */

  const now = new Date();

  const upcomingEvents = events.filter(
    (event) => new Date(event.date) >= now
  );

  const pastEvents = events.filter(
    (event) => new Date(event.date) < now
  );

  if (loading) return <div className="events-loading">Loading...</div>;

  return (
    <div className="events-container">
      <h1 className="new-page-main-title">Our Events</h1>
      <p className="page-subtitle">Explore our latest events</p>

      {/* 🔥 UPCOMING EVENTS */}
      <h2 className="page-subtitle">Upcoming Events</h2>
      <div className="event-grid">
        {upcomingEvents.length ? (
          upcomingEvents.map((event) => (
            <EventCard key={event._id} event={event} />
          ))
        ) : (
          <p>No upcoming events.</p>
        )}
      </div>

      {/* 🔥 PAST EVENTS */}
      <h2 className="page-subtitle" style={{ marginTop: "4rem" }}>
        Past Events
      </h2>
      <div className="event-grid">
        {pastEvents.length ? (
          pastEvents.map((event) => (
            <EventCard key={event._id} event={event} />
          ))
        ) : (
          <p>No past events.</p>
        )}
      </div>

      {/* 🔥 ADD EVENT BUTTON (Admin Only) */}
      {isAdmin && (
        <button
          className="open-add-event-button"
          onClick={() => setShowForm(true)}
        >
          + Add Event
        </button>
      )}

      {/* 🔥 Add Event Modal */}
      {showForm && isAdmin && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <h2>Add New Event</h2>

            <AddEventForm
              onEventAdded={() => {
                setShowForm(false);
                fetchEvents();
              }}
            />

            <button
              className="close-modal-button"
              onClick={() => setShowForm(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* 🔐 ADMIN BUTTON */}
      <div className="admin-btn-container">
        {!isAdmin ? (
          <button onClick={handleAdminAccess} className="admin-btn">
            🔐 Admin Access
          </button>
        ) : (
          <button
            onClick={() => {
              localStorage.removeItem("isAdmin");
              alert("Admin Logged Out");
              window.location.reload();
            }}
            className="admin-btn admin-logout"
          >
            🚪 Admin Logout
          </button>
        )}
      </div>
    </div>
  );
};

export default Events;