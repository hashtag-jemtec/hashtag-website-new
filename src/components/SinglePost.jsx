import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import sanityClient from "../client.js";
import { PortableText } from "@portabletext/react";
import "./SinglePost.css";

const SinglePost = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    excerpt: "",
    mainImageFile: null,
    mainImageRef: null,
    blocks: [],
  });

  // Fetch the post by slug
  useEffect(() => {
    sanityClient
      .fetch(
        `*[slug.current == $slug][0]{
          _id,
          title,
          slug,
          excerpt,
          mainImage{asset->{_id,url}},
          contentBlocks[]{
            _type,
            _type == "block" => @,
            _type == "image" => { asset->{_id,url} }
          }
        }`,
        { slug }
      )
      .then((data) => {
        if (data) {
          setPost(data);
        } else {
          setError("Post not found.");
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError("Failed to load post.");
        setLoading(false);
      });
  }, [slug]);

  // Delete Blog
  const handleDelete = async () => {
    const password = prompt("Enter password to delete this blog:");
    if (password !== import.meta.env.VITE_ADD_BLOG_PASSWORD) {
      alert("❌ Wrong password!");
      return;
    }
    try {
      await sanityClient.delete(post._id);
      alert("✅ Blog deleted!");
      navigate("/blogs");
    } catch (err) {
      console.error(err);
      alert("⚠️ Error deleting blog.");
    }
  };

  // Start Editing
  const handleEdit = () => {
    const password = prompt("Enter password to edit this blog:");
    if (password !== import.meta.env.VITE_ADD_BLOG_PASSWORD) {
      alert("❌ Wrong password!");
      return;
    }

    const editableBlocks = post.contentBlocks
      .map((block) => {
        if (block._type === "block") {
          const text = block.children?.map((c) => c.text).join(" ") || "";
          return { type: "text", text };
        } else if (block._type === "image") {
          return { type: "image", ref: block.asset?._id || null, file: null };
        }
        return null;
      })
      .filter(Boolean);

    setFormData({
      title: post.title,
      excerpt: post.excerpt || "",
      mainImageFile: null,
      mainImageRef: post.mainImage?.asset?._id || null,
      blocks: editableBlocks,
    });

    setIsEditing(true);
  };

  // Add new blocks
  const addTextBlock = () =>
    setFormData({
      ...formData,
      blocks: [...formData.blocks, { type: "text", text: "" }],
    });

  const addImageBlock = () =>
    setFormData({
      ...formData,
      blocks: [...formData.blocks, { type: "image", file: null, ref: null }],
    });

  const removeBlock = (index) => {
    const newBlocks = [...formData.blocks];
    newBlocks.splice(index, 1);
    setFormData({ ...formData, blocks: newBlocks });
  };

  const handleTextChange = (index, value) => {
    const newBlocks = [...formData.blocks];
    newBlocks[index].text = value;
    setFormData({ ...formData, blocks: newBlocks });
  };

  const handleImageChange = (index, file) => {
    const newBlocks = [...formData.blocks];
    newBlocks[index].file = file;
    newBlocks[index].ref = null; // reset ref if new file uploaded
    setFormData({ ...formData, blocks: newBlocks });
  };

  const handleMainImageChange = (file) => {
    setFormData({ ...formData, mainImageFile: file, mainImageRef: null });
  };

  // Update Blog
  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      // Handle main image
      let mainImage = null;
      if (formData.mainImageFile) {
        const uploaded = await sanityClient.assets.upload("image", formData.mainImageFile, {
          contentType: formData.mainImageFile.type,
          filename: formData.mainImageFile.name,
        });
        mainImage = { _type: "image", asset: { _type: "reference", _ref: uploaded._id } };
      } else if (formData.mainImageRef) {
        mainImage = { _type: "image", asset: { _type: "reference", _ref: formData.mainImageRef } };
      }

      // Handle content blocks
      const updatedBlocks = [];
      for (const block of formData.blocks) {
        if (block.type === "text") {
          updatedBlocks.push({ _type: "block", children: [{ _type: "span", text: block.text }] });
        } else if (block.type === "image") {
          if (block.file) {
            const uploaded = await sanityClient.assets.upload("image", block.file, {
              contentType: block.file.type,
              filename: block.file.name,
            });
            updatedBlocks.push({ _type: "image", asset: { _type: "reference", _ref: uploaded._id } });
          } else if (block.ref) {
            updatedBlocks.push({ _type: "image", asset: { _type: "reference", _ref: block.ref } });
          }
        }
      }

      await sanityClient
        .patch(post._id)
        .set({
          title: formData.title,
          excerpt: formData.excerpt,
          mainImage,
          contentBlocks: updatedBlocks,
        })
        .commit();

      alert("✅ Blog updated successfully!");
      setIsEditing(false);
      window.location.reload();
    } catch (err) {
      console.error(err);
      alert("⚠️ Error updating blog.");
    }
  };

  if (loading) return <div className="single-post-loading">Loading...</div>;
  if (error) return <div className="single-post-error">{error}</div>;
  if (!post) return <div>No post found.</div>;

  return (
    <div className="single-post-page">
      <div className="single-post-container">
        {/* Close Button */}
        <button onClick={() => navigate("/blogs")} className="close-btn" title="Go back">
          ✖
        </button>

        {/* Edit Mode */}
        {isEditing ? (
          <form onSubmit={handleUpdate} className="edit-post-form">
            <h2>Edit Blog</h2>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Title"
              required
            />
            <textarea
              value={formData.excerpt}
              onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
              placeholder="Excerpt"
              rows="3"
            />

            {/* Main Image */}
            <div className="main-image-edit">
              {formData.mainImageRef && !formData.mainImageFile && (
                <img
                  src={`https://cdn.sanity.io/images/<YOUR_PROJECT_ID>/production/${formData.mainImageRef}.jpg`}
                  alt="Main"
                  style={{ maxWidth: "250px", marginBottom: "0.5rem", borderRadius: "6px" }}
                />
              )}
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleMainImageChange(e.target.files[0])}
              />
              {formData.mainImageRef && !formData.mainImageFile && <p>Current main image</p>}
            </div>

            {/* Content Blocks */}
            {formData.blocks.map((block, idx) => (
              <div key={idx} className="block-container">
                <button type="button" onClick={() => removeBlock(idx)}>×</button>
                {block.type === "text" ? (
                  <textarea
                    value={block.text}
                    onChange={(e) => handleTextChange(idx, e.target.value)}
                    placeholder="Enter text..."
                    required
                  />
                ) : (
                  <div className="image-block-edit">
                    {block.ref && !block.file && (
                      <img
                        src={`https://cdn.sanity.io/images/<YOUR_PROJECT_ID>/production/${block.ref}.jpg`}
                        alt="Existing"
                        style={{ maxWidth: "200px", marginBottom: "0.5rem", borderRadius: "6px" }}
                      />
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageChange(idx, e.target.files[0])}
                    />
                    {block.ref && !block.file && <p>Current image (choose new file to replace)</p>}
                  </div>
                )}
              </div>
            ))}

            <div className="block-buttons">
              <button type="button" onClick={addTextBlock}>+ Add Text Block</button>
              <button type="button" onClick={addImageBlock}>+ Add Image Block</button>
            </div>

            <button type="submit">Update</button>
          </form>
        ) : (
          <>
            {/* Header */}
            <div className="single-post-header">
              <h1 className="single-post-title">{post.title}</h1>
              <p>{post.excerpt}</p>
            </div>

            {/* Main Image */}
            {post.mainImage?.asset?.url && (
              <div className="single-post-hero-image-container">
                <img
                  src={post.mainImage.asset.url}
                  alt={post.title}
                  className="single-post-hero-image"
                />
              </div>
            )}

            {/* Content */}
            <div className="single-post-content-wrapper">
              <div className="single-post-content">
                {post.contentBlocks?.map((block, idx) => {
                  if (block._type === "block") return <PortableText key={idx} value={[block]} />;
                  if (block._type === "image" && block.asset?.url)
                    return (
                      <img
                        key={idx}
                        src={block.asset.url}
                        alt={`block-img-${idx}`}
                        style={{
                          maxWidth: "100%",
                          height: "auto",
                          borderRadius: "8px",
                          margin: "1.5rem 0",
                        }}
                      />
                    );
                  return null;
                })}
              </div>

              {/* Action Buttons */}
              <div className="single-post-actions">
                <button className="edit-btn" onClick={handleEdit}>✏️ Edit</button>
                <button className="delete-btn" onClick={handleDelete}>🗑️ Delete</button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default SinglePost;
