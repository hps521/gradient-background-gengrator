# Gradient Background Generator

A powerful Next.js application for creating stunning SVG gradient backgrounds with real-time preview and customizable color palettes.

## Features

- **Real-time Preview**: See your gradient backgrounds update instantly as you modify colors
- **Color Wheel Picker**: Intuitive color wheel interface for selecting colors on a single color wheel
- **Two Selection Modes**:
  - **自由选择模式 (Free Selection)**: Choose two colors independently on the color wheel
  - **推荐选择模式 (Recommended Selection)**: Select one color and get professional color recommendations based on color theory
- **Color Theory Recommendations**: Get complementary, analogous, triadic, split-complementary, and tetradic color combinations
- **Preset Templates**: Choose from professionally designed color combinations
- **API Integration**: Generate gradients programmatically via REST API
- **SVG Export**: Download your creations as high-quality SVG files
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Getting Started

Read the documentation at https://opennext.js.org/cloudflare.

## Develop

Run the Next.js development server:

```bash
npm install
npm run dev
# or similar package manager command
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Testing

The project includes comprehensive tests for color conversion and recommendation algorithms. To verify functionality, you can:

1. Run the development server and manually test the color picker
2. Inspect the test file at `src/lib/utils.test.ts` which contains test cases for:
   - RGB ↔ HEX ↔ HSL color conversions
   - Color recommendation algorithms
   - Complementary, analogous, triadic, split-complementary, tetradic color combinations

## Color Recommendation Algorithm

The color recommendation system uses well-established color theory principles:

1. **互补色 (Complementary Colors)**: Colors that are opposite each other on the color wheel (180° apart)
2. **邻近色 (Analogous Colors)**: Colors that are next to each other on the color wheel (±30°)
3. **三元色 (Triadic Colors)**: Three colors equally spaced around the color wheel (120° apart)
4. **分裂互补 (Split-Complementary Colors)**: A variation of complementary using the two colors adjacent to the complement (±150° and ±210°)
5. **四元色 (Tetradic Colors)**: Four colors arranged in two complementary pairs (90° apart)

## Preview

Preview the application locally on the Cloudflare runtime:

```bash
npm run preview
# or similar package manager command
```

## Deploy

Deploy the application to Cloudflare:

```bash
npm run deploy
# or similar package manager command
```

## Custom Domain

The deployed application is available at:

**gbg.nuclearrockstone.xyz**

Configure your DNS and Cloudflare settings accordingly (add the appropriate CNAME/A records and route the domain to your Cloudflare deployment).

## API Usage

Generate gradients programmatically using the REST API:

```
GET https://gbg.nuclearrockstone.xyz/api?colors=hex_FF0000&colors=hex_00FF00&width=800&height=600
```

### Parameters:
- `colors`: Hex colors with `hex_` prefix (e.g., `hex_FF0000` for red)
- `width`: Image width in pixels (100-2000)
- `height`: Image height in pixels (100-2000)

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!
