import React, { useState } from 'react';
import sanityClient from '../client';

const AddBlogForm = ({ onBlogAdded }) => {
  const [title, setTitle] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [mainImageFile, setMainImageFile] = useState(null);
  const [blocks, setBlocks] = useState([{ type: 'text', text: '' }]);
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const addTextBlock = () => setBlocks([...blocks, { type: 'text', text: '' }]);
  const addImageBlock = () => setBlocks([...blocks, { type: 'image', file: null }]);
  const removeBlock = (index) => {
    const newBlocks = [...blocks];
    newBlocks.splice(index, 1);
    setBlocks(newBlocks);
  };

  const handleTextChange = (index, value) => {
    const newBlocks = [...blocks];
    newBlocks[index].text = value;
    setBlocks(newBlocks);
  };

  const handleImageChange = (index, file) => {
    const newBlocks = [...blocks];
    newBlocks[index].file = file;
    setBlocks(newBlocks);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== import.meta.env.VITE_ADD_BLOG_PASSWORD) {
      setMessage('❌ Wrong password!');
      return;
    }
    if (!mainImageFile) {
      setMessage('❌ Please select a main image!');
      return;
    }

    setIsUploading(true);

    try {
      const mainImageAsset = await sanityClient.assets.upload('image', mainImageFile, {
        contentType: mainImageFile.type,
        filename: mainImageFile.name,
      });

      const contentBlocksForSanity = await Promise.all(
        blocks.map(async (block) => {
          if (block.type === 'text') {
            return { _type: 'block', children: [{ _type: 'span', text: block.text }] };
          } else if (block.type === 'image' && block.file) {
            const asset = await sanityClient.assets.upload('image', block.file, {
              contentType: block.file.type,
              filename: block.file.name,
            });
            return { _type: 'image', asset: { _type: 'reference', _ref: asset._id } };
          }
        })
      );

      await sanityClient.create({
        _type: 'post',
        title,
        slug: { _type: 'slug', current: `${title.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}` },
        excerpt,
        mainImage: { _type: 'image', asset: { _type: 'reference', _ref: mainImageAsset._id } },
        contentBlocks: contentBlocksForSanity,
        publishedAt: new Date().toISOString(),
      });

      setMessage('✅ Blog added successfully!');
      setTitle('');
      setExcerpt('');
      setBlocks([{ type: 'text', text: '' }]);
      setMainImageFile(null);
      setPassword('');
      if (onBlogAdded) onBlogAdded();
    } catch (err) {
      console.error(err);
      setMessage('⚠️ Error adding blog.');
    }

    setIsUploading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="add-blog-form">
      <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Blog Title" required />
      <input value={excerpt} onChange={(e) => setExcerpt(e.target.value)} placeholder="Short Excerpt" required />

      <label>Main Image:</label>
      <input type="file" accept="image/*" onChange={(e) => setMainImageFile(e.target.files[0])} required />

      {blocks.map((block, index) => (
        <div key={index} className="block-container">
          <button
            type="button"
            className="remove-block-button"
            onClick={() => removeBlock(index)}
          >
            ×
          </button>
          {block.type === 'text' ? (
            <textarea
              value={block.text}
              onChange={(e) => handleTextChange(index, e.target.value)}
              placeholder="Enter text..."
              required
            />
          ) : (
            <input type="file" accept="image/*" onChange={(e) => handleImageChange(index, e.target.files[0])} />
          )}
        </div>
      ))}

      <div className="block-buttons">
        <button type="button" onClick={addTextBlock}>+ Add Text Block</button>
        <button type="button" onClick={addImageBlock}>+ Add Image Block</button>
      </div>

      <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter Password" required />

      <button type="submit" disabled={isUploading}>{isUploading ? 'Uploading...' : 'Add Blog'}</button>
      <p>{message}</p>
    </form>
  );
};

export default AddBlogForm;
