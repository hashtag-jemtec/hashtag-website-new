import { createClient } from '@sanity/client';

export default createClient({
  // You can find your projectId in your sanity.json file
  // inside the sanity-studio folder
  projectId: 'ynac3bjm', 
  dataset: 'production',
  useCdn: false, // `false` if you want to ensure fresh data
  apiVersion: '2023-05-03',
  token: import.meta.env.VITE_SANITY_TOKEN // use a UTC date in YYYY-MM-DD format
});