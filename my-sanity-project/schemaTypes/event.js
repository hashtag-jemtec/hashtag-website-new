// sanity/schemas/event.js
export default {
  name: "event",
  title: "Event",
  type: "document",
  fields: [
    {
      name: "title",
      title: "Title",
      type: "string",
    },
    {
      name: "description",
      title: "Description",
      type: "text",
    },
    {
      name: "image",
      title: "Image",
      type: "image",
      options: {
        hotspot: true,
      },
    },
    {
      name: "date",
      title: "Event Date",
      type: "datetime",
    },
    {
      name: "registerUrl",
      title: "Registration URL",
      type: "url",
    },
    {
      name: "isUpcoming",
      title: "Is Upcoming",
      type: "boolean",
      description: "Check if event is upcoming or past",
    },
  ],
};
