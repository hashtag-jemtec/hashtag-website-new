import { useState } from "react";
import "./App.css";
import Navbar from "./components/Navbar.jsx";
import Logo from "./components/Logo.jsx";
import { Routes, Route } from "react-router-dom";
import Home from "./components/Home.jsx";
import { SparklesCore } from "./components/SparklesCore.jsx";
import Contact from "./components/Contact";
import Banner from "./components/Banner.jsx";
import Events from "./components/Events.jsx";
import SingleEvent from "./components/SingleEvent.jsx";   // ✅ ADD
import AddEvent from "./components/AddEvent.jsx";         // ✅ ADD
import Team from "./components/Team.jsx";
import Blogs from "./components/Blogs";
import SinglePost from "./components/SinglePost";
import Alumni from "./components/Alumni";

function App() {
  return (
    <div>
      <Navbar />
      <Logo />
      <SparklesCore particleDensity={250} particleColor="#FFFFFF" />

      <Routes>
        {/* Home */}
        <Route path="/" element={<Home />} />

        {/* Blogs */}
        <Route path="/blogs" element={<Blogs />} />
        <Route path="/blogs/:slug" element={<SinglePost />} />

        {/* Events */}
        <Route path="/events" element={<Events />} />
        <Route path="/events/add" element={<AddEvent />} />       
        <Route path="/events/:id" element={<SingleEvent />} />   

        {/* Other Pages */}
        <Route path="/team" element={<Team />} />
        <Route path="/alumni" element={<Alumni />} />
        <Route path="/contact" element={<Contact />} />
      </Routes>
    </div>
  );
}

export default App;