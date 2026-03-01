// schemas/post.js
export default {
  name: 'post',
  type: 'document',
  title: 'Post',
  fields: [
    { name: 'title', type: 'string' },
    { name: 'slug', type: 'slug', options: { source: 'title', maxLength: 96 } },
    { name: 'excerpt', type: 'text' },
    {
      name: 'body',
      type: 'array',
      title: 'Body Content',
      of: [
        { type: 'block' },       // text block
        { type: 'image' }        // images
      ]
    },
    { name: 'publishedAt', type: 'datetime' }
  ]
};
