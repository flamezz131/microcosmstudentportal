/**
 * Image registry: the only place image URLs live.
 *
 * ORGANIZATION PHOTOS (local, verified): web-optimized copies in /public/images.
 *   Group photos are used at most once per page (home: `team` in About, `launchCrowd` in Achievements).
 *
 * REFERENCE PHOTOS (online, temporary): royalty-free Unsplash images chosen to show
 *   the intended mood. Replace each URL with an organization photo when available;
 *   nothing else needs to change. If one fails to load, a branded gradient is shown.
 */
const ref = (id: string, w = 1400) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

export const images = {
  // ── Organization photos (verified) ──────────────────────────────
  team: "/images/team-microcosm.jpg", // Microcosm team at Dr. N. Mahalingam Vigyan Bhavan
  launch: "/images/launch-dashboard.jpg", // Dashboard launch (stage group photo)
  launchCrowd: "/images/launch-dashboard-2.jpg", // Dashboard launch (second frame)
  recruitmentPoster: "/images/recruitment-poster.jpg",
  fieldResearch: "/images/hero-field-research.jpg", // from the Figma reference

  // ── Reference photos (online placeholders, replace later) ───────
  hero: ref("1497436072909-60f360e1d4b1", 2000), // aerial: forest meets turquoise water
  landscape: ref("1532601224476-15c79f2f7a51", 2000), // green hills with wind turbines
  solarFarm: ref("1497435334941-8c899ee9e8e9"), // aerial solar farm
  solarPanels: ref("1508514177221-188b1cf16e9d"), // solar panels, blue sky
  solarClose: ref("1497440001374-f26997328c1b"), // solar panels on grass
  wasteBins: ref("1532996122724-e3c354a0b15b"), // segregated waste bins
  seedlings: ref("1523348837708-15d4a09cfac2"), // seedlings in pots
  handsPlant: ref("1542601906990-b4d3fb778b09"), // hands holding a plant
  crops: ref("1625246333195-78d9c38ad449"), // crop rows
  cattle: ref("1500595046743-cd271d694d30"), // cattle at sunset
  dairyCow: ref("1570042225831-d98fa7577f1e"), // dairy cow in a field
  elephant: ref("1557050543-4d5f4e07ef46"), // elephant in grassland
  lab: ref("1581091226825-a6a2a5aee158"), // engineer working in a lab
  circuit: ref("1518770660439-4636190af475"), // circuit board
  analytics: ref("1551288049-bebda4e38f71"), // analytics dashboard on a screen
  coding: ref("1531482615713-2afd69097998"), // students coding together
  laptopsTeam: ref("1522202176988-66273c2fd55f"), // students with laptops
  studyGroup: ref("1523240795612-9a054b0db644"), // students studying together
  workshop: ref("1552664730-d307ca884978"), // workshop with sticky notes
  studio: ref("1556761175-b413da4baf72"), // team in a studio office
  stage: ref("1505373877841-8d25f7d46678"), // presentation on stage
  audience: ref("1540575467063-178a50c2df87"), // conference audience
  hackathon: ref("1504384308090-c894fdcc538d"), // large hackathon hall
  volunteer: ref("1559027615-cd4628902d4a"), // volunteer at an event
} as const;
