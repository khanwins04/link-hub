import mongoose from 'mongoose';

const socialSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    platform: { type: String, required: true },
    label: { type: String, default: '' },
    url: { type: String, required: true },
    icon: { type: String, default: 'link' },
    brandColor: { type: String, default: '' },
  },
  { _id: false }
);

const categorySchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    label: { type: String, required: true },
  },
  { _id: false }
);

const highlightSchema = new mongoose.Schema(
  {
    value: { type: String, required: true },
    label: { type: String, required: true },
  },
  { _id: false }
);

const linkItemSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    url: { type: String, required: true },
    icon: { type: String, default: 'link' },
    category: { type: String, default: 'all' },
    section: { type: String, default: 'Havolalar' },
    featured: { type: Boolean, default: false },
    bento: { type: String, enum: ['wide', 'square'], default: 'square' },
    visual: { type: String, default: '' },
    accentColor: { type: String, default: '' },
    tag: { type: String, default: '' },
    metaBadge: { type: String, default: '' },
    enabled: { type: Boolean, default: true },
  },
  { _id: false }
);

const hubProfileSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, default: 'default' },
    brandLabel: { type: String, default: 'Shaxsiy markaz' },
    seo: {
      title: String,
      description: String,
      ogImage: String,
      canonicalUrl: String,
    },
    profile: {
      name: { type: String, required: true },
      handle: String,
      initials: String,
      avatarUrl: String,
      verified: { type: Boolean, default: false },
      headline: String,
      bio: String,
      location: String,
      timezone: { type: String, default: 'Asia/Tashkent' },
      availability: {
        active: { type: Boolean, default: true },
        label: String,
      },
      highlights: [highlightSchema],
      primaryAction: {
        label: String,
        url: String,
        icon: String,
      },
    },
    socials: [socialSchema],
    categories: [categorySchema],
    links: [linkItemSchema],
    footer: {
      text: String,
    },
  },
  { timestamps: true }
);

export const HubProfile = mongoose.model('HubProfile', hubProfileSchema);
