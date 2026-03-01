import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import sanityClient from '../client.js';
import AddBlogForm from './AddBlogForm';
import './Blogs.css';

const BlogCard = ({ post }) => (
  <Link to={`/blogs/${post.slug.current}`} className="blog-card-link">
    <div className="blog-card">
      <div className="card-header">
        <div className="window-dots">
          <span></span>
          <span></span>
          <span></span>
        </div>
        <div className="file-name">{post.title}</div>
      </div>

      {post.mainImageUrl && (
        <div className="card-image-container">
          <img src={post.mainImageUrl} alt={post.title} className="card-image" />
        </div>
      )}

      <div className="card-body">
        <div className="card-content">
          <p className="card-excerpt">{post.excerpt}</p>
        </div>
        <div className="card-button">Read More</div>
      </div>
    </div>
  </Link>
);

const Blogs = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const isAdmin = localStorage.getItem("isAdmin") === "true"; // ✅ ADMIN CHECK

  const fetchPosts = () => {
    setLoading(true);
    sanityClient
      .fetch(
        `*[_type=="post"] | order(publishedAt desc){
          _id,
          title,
          slug,
          excerpt,
          "mainImageUrl": mainImage.asset->url
        }`
      )
      .then((data) => {
        setPosts(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError('Failed to load posts.');
        setLoading(false);
      });
  };

   const handleAdminAccess = () => {
    const pass = prompt("Enter Admin Password:");

    if (pass === import.meta.env.VITE_ADD_BLOG_PASSWORD) {        // 👈 apna password yaha change kar sakta hai
      localStorage.setItem("isAdmin", "true");
      alert("Admin Access Granted!");
      window.location.reload();
    } else {
      alert("Wrong password");
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  if (loading) return <div className="blog-loading">Loading...</div>;
  if (error) return <div className="blog-error">{error}</div>;

  return (
    <div className="blogs-container">
      <h1 className="new-page-main-title">Our Blog</h1>
      <p className="page-subtitle">Check out our latest posts</p>

      {/* Blog Grid */}
      <div className="blog-grid">
        {posts.length ? (
          posts.map((post) => <BlogCard key={post._id} post={post} />)
        ) : (
          <p>No posts found.</p>
        )}
      </div>

      {/* 🔥 ADD BLOG BUTTON — Only for Admin */}
      {isAdmin && (
        <button
          className="open-add-blog-button"
          onClick={() => setShowForm(true)}
        >
          + Add Blog
        </button>
      )}

      {/* Add Blog Modal */}
      {showForm && isAdmin && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Add a New Blog</h2>
            <AddBlogForm
              onBlogAdded={() => {
                setShowForm(false);
                fetchPosts();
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

export default Blogs;

