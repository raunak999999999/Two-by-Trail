"use client";

import { useState } from "react";

type Terrain =
  | "All"
  | "Mountains"
  | "Valleys & Forests"
  | "Coast & Backwaters"
  | "Heritage & Boulders"
  | "Spiritual & Sacred";

type OffbeatPlace = {
  id: string;
  name: string;
  state: string;
  terrain: Exclude<Terrain, "All">;
  crowdLevel: "Very Low" | "Low";
  bestMonths: string;
  nearestHub: string;
  summary: string;
  vibes: string[];
  plannerQuery: string;
};

const OFFBEAT_PLACES: OffbeatPlace[] = [
  {
    id: "kalap",
    name: "Kalap",
    state: "Uttarakhand",
    terrain: "Mountains",
    crowdLevel: "Very Low",
    bestMonths: "Apr – Jun · Dec – Feb",
    nearestHub: "Dehradun (7–8 hrs drive + short walk)",
    summary:
      "A silent wooden-house village tucked in the Tons Valley with cedar trails, zero tourist traffic, and pitch-black starry skies.",
    vibes: ["Nature Trails", "No Crowds", "Stargazing"],
    plannerQuery: "Kalap",
  },
  {
    id: "demul",
    name: "Demul",
    state: "Himachal Pradesh",
    terrain: "Mountains",
    crowdLevel: "Very Low",
    bestMonths: "Jun – Sep",
    nearestHub: "Kaza, Spiti Valley (1.5 hrs drive)",
    summary:
      "High-altitude Spitian village where families rotate hosting travelers in traditional mud-brick homestays surrounded by barley fields.",
    vibes: ["Offbeat Places", "Slow Travel", "No Crowds"],
    plannerQuery: "Spiti Valley",
  },
  {
    id: "ziro",
    name: "Ziro Valley (Hong & Hari)",
    state: "Arunachal Pradesh",
    terrain: "Valleys & Forests",
    crowdLevel: "Low",
    bestMonths: "Mar – May · Sep – Nov",
    nearestHub: "Naharlagun Railway Station (3.5 hrs drive)",
    summary:
      "Pine-ringed plateau of the Apatani tribe, famous for misty bamboo forests, terraced wet-rice fields, and unhurried cycling loops.",
    vibes: ["Slow Travel", "Local Food", "Nature Trails"],
    plannerQuery: "Ziro Valley",
  },
  {
    id: "aghanashini",
    name: "Aghanashini Backwaters",
    state: "Karnataka",
    terrain: "Coast & Backwaters",
    crowdLevel: "Very Low",
    bestMonths: "Oct – Feb",
    nearestHub: "Gokarna Road Station (30 mins)",
    summary:
      "Untouched estuary and quiet fishing hamlets just south of Gokarna — wooden ferry crossings, mangroves, and deserted sunset coves.",
    vibes: ["No Crowds", "Slow Travel", "Train Journeys"],
    plannerQuery: "Gokarna",
  },
  {
    id: "anegundi",
    name: "Anegundi",
    state: "Karnataka",
    terrain: "Heritage & Boulders",
    crowdLevel: "Low",
    bestMonths: "Nov – Feb",
    nearestHub: "Hosapete Junction (45 mins)",
    summary:
      "Older than Hampi and across the Tungabhadra River — quiet granite boulder lanes, banana-fiber craft workshops, and empty sunrise hills.",
    vibes: ["Offbeat Places", "Local Food", "Slow Travel"],
    plannerQuery: "Hampi",
  },
  {
    id: "mudh",
    name: "Mudh Village (Pin Valley)",
    state: "Himachal Pradesh",
    terrain: "Valleys & Forests",
    crowdLevel: "Very Low",
    bestMonths: "Jun – Sep",
    nearestHub: "Kaza, Spiti Valley (2 hrs drive)",
    summary:
      "The last motorable village in Pin Valley National Park, framed by dramatic red-brown ridges and glacial streams.",
    vibes: ["Mountain Treks", "Nature Trails", "No Crowds"],
    plannerQuery: "Spiti Valley",
  },
  {
    id: "rajgundha",
    name: "Rajgundha Valley",
    state: "Himachal Pradesh",
    terrain: "Mountains",
    crowdLevel: "Very Low",
    bestMonths: "Apr – Jun · Sep – Nov",
    nearestHub: "Bir / Billing (2.5 hrs trek or drive via Barot)",
    summary:
      "Car-free alpine valley behind Billing lined with slate-roofed wooden homes, terraced potato fields, and quiet river crossings.",
    vibes: ["Mountain Treks", "No Crowds", "Stargazing"],
    plannerQuery: "Bir Billing",
  },
  {
    id: "thachi",
    name: "Thachi Valley",
    state: "Himachal Pradesh",
    terrain: "Valleys & Forests",
    crowdLevel: "Very Low",
    bestMonths: "Mar – Jun · Oct – Dec",
    nearestHub: "Aut Tunnel / Mandi (2 hrs drive)",
    summary:
      "Quiet apple-orchard valley known for Kathkuni wooden temples, pine-needle ridge walks, and unhurried village homestays.",
    vibes: ["Slow Travel", "Nature Trails", "No Crowds"],
    plannerQuery: "Thachi Valley",
  },
  {
    id: "barot",
    name: "Barot Valley",
    state: "Himachal Pradesh",
    terrain: "Valleys & Forests",
    crowdLevel: "Low",
    bestMonths: "Mar – Jun · Sep – Nov",
    nearestHub: "Joginder Nagar (2 hrs drive)",
    summary:
      "Cedar-fringed valley along the Uhl River with old haulage tram tracks, trout streams, and misty walks into Nargu Sanctuary.",
    vibes: ["Nature Trails", "Slow Travel", "Local Food"],
    plannerQuery: "Barot Valley",
  },
  {
    id: "chitkul",
    name: "Chitkul (Lower Baspa Edge)",
    state: "Himachal Pradesh",
    terrain: "Mountains",
    crowdLevel: "Low",
    bestMonths: "May – Oct",
    nearestHub: "Sangla (1.5 hrs drive)",
    summary:
      "High-altitude Kinnaur village where walking twenty minutes past the last signboard puts you alone beside snowmelt and buckwheat fields.",
    vibes: ["Mountains", "Slow Travel", "No Crowds"],
    plannerQuery: "Chitkul",
  },
  {
    id: "killar",
    name: "Killar (Pangi Valley)",
    state: "Himachal Pradesh",
    terrain: "Mountains",
    crowdLevel: "Very Low",
    bestMonths: "Jun – Sep",
    nearestHub: "Chamba via Sach Pass (8–10 hrs drive)",
    summary:
      "Remote Chenab gorge headquarters surrounded by sheer cliff roads, hanging bridges, and traditional Himalayan barley villages.",
    vibes: ["No Crowds", "Mountain Treks", "Offbeat Places"],
    plannerQuery: "Pangi Valley",
  },
  {
    id: "bharmour",
    name: "Bharmour",
    state: "Himachal Pradesh",
    terrain: "Mountains",
    crowdLevel: "Low",
    bestMonths: "Apr – Oct",
    nearestHub: "Chamba (2.5 hrs drive)",
    summary:
      "Historic Gaddi shepherd town home to the 84 ancient Chaurasi shrines and cedar-lined footpaths climbing to Bharmani ridge.",
    vibes: ["Local Culture", "Mountain Treks", "Slow Travel"],
    plannerQuery: "Bharmour",
  },
  {
    id: "gushaini",
    name: "Gushaini & Bathad",
    state: "Himachal Pradesh",
    terrain: "Valleys & Forests",
    crowdLevel: "Low",
    bestMonths: "Mar – Jun · Sep – Nov",
    nearestHub: "Aut Tunnel (2 hrs drive)",
    summary:
      "Gateway to the Great Himalayan National Park buffer zone — clear glacial streams, old water-powered stone mills, and walnut orchards.",
    vibes: ["Nature Trails", "Slow Travel", "No Crowds"],
    plannerQuery: "Tirthan Valley",
  },
  {
    id: "munsiyari",
    name: "Munsiyari",
    state: "Uttarakhand",
    terrain: "Mountains",
    crowdLevel: "Low",
    bestMonths: "Mar – May · Oct – Dec",
    nearestHub: "Kathgodam Railway Station (8–9 hrs drive)",
    summary:
      "Front-row amphitheater facing the five Panchachuli peaks, with frost-covered winter walks up to Khaliya ridge.",
    vibes: ["Mountain Treks", "Stargazing", "No Crowds"],
    plannerQuery: "Munsiyari",
  },
  {
    id: "binsar",
    name: "Binsar Sanctuary Edge",
    state: "Uttarakhand",
    terrain: "Valleys & Forests",
    crowdLevel: "Low",
    bestMonths: "Oct – Apr",
    nearestHub: "Almora (1.5 hrs drive)",
    summary:
      "Quiet Kumaon oak and rhododendron ridge where village footpaths lead to sunrise views of Nanda Devi and Trishul.",
    vibes: ["Nature Trails", "Slow Travel", "No Crowds"],
    plannerQuery: "Binsar",
  },
  {
    id: "ukhimath",
    name: "Ukhimath & Sari Village",
    state: "Uttarakhand",
    terrain: "Mountains",
    crowdLevel: "Low",
    bestMonths: "Oct – Apr",
    nearestHub: "Rudraprayag (1.5 hrs drive)",
    summary:
      "Serene winter seat of Kedarnath and quiet village base for Deoria Taal, wood-stove homestays, and crisp Himalayan stargazing.",
    vibes: ["Slow Travel", "Stargazing", "No Crowds"],
    plannerQuery: "Ukhimath",
  },
  {
    id: "kartik-swami",
    name: "Kartik Swami Ridge",
    state: "Uttarakhand",
    terrain: "Mountains",
    crowdLevel: "Low",
    bestMonths: "Oct – May",
    nearestHub: "Kanakchauri near Rudraprayag (1.5 hrs drive + 3 km walk)",
    summary:
      "A gentle forest climb ending on a 360-degree hilltop shrine overlooking Chaukhamba and the Garhwal snowline.",
    vibes: ["Mountain Treks", "Stargazing", "No Crowds"],
    plannerQuery: "Kartik Swami",
  },
  {
    id: "khirsu",
    name: "Khirsu",
    state: "Uttarakhand",
    terrain: "Mountains",
    crowdLevel: "Very Low",
    bestMonths: "Oct – May",
    nearestHub: "Pauri Garhwal (45 mins drive)",
    summary:
      "Unspoiled deodar-ringed hamlet with zero resort sprawl, wide Garhwal horizon views, and empty terraced village paths.",
    vibes: ["No Crowds", "Slow Travel", "Nature Trails"],
    plannerQuery: "Khirsu",
  },
  {
    id: "darjeeling-chatakpur",
    name: "Chatakpur",
    state: "West Bengal",
    terrain: "Valleys & Forests",
    crowdLevel: "Very Low",
    bestMonths: "Oct – Apr",
    nearestHub: "Sonada / Darjeeling (1 hr drive)",
    summary:
      "A tiny eco-village inside Senchal Wildlife Sanctuary offering organic homestays and clear dawn views of Kanchenjunga.",
    vibes: ["No Crowds", "Slow Travel", "Nature Trails"],
    plannerQuery: "Chatakpur",
  },
  {
    id: "pedong",
    name: "Pedong & Sillery Gaon",
    state: "West Bengal",
    terrain: "Mountains",
    crowdLevel: "Very Low",
    bestMonths: "Oct – Apr",
    nearestHub: "Kalimpong (1 hr drive)",
    summary:
      "Misty pine ridge along the old Silk Road with orchid nurseries, cryptomeria forests, and ruined Damsang Fort trails.",
    vibes: ["Slow Travel", "Nature Trails", "No Crowds"],
    plannerQuery: "Kalimpong",
  },
  {
    id: "zuluk",
    name: "Zuluk (Old Silk Route)",
    state: "Sikkim",
    terrain: "Mountains",
    crowdLevel: "Low",
    bestMonths: "Apr – May · Sep – Nov",
    nearestHub: "NJP / Gangtok (4 hrs drive)",
    summary:
      "Dramatic 32-hairpin high-altitude hamlet facing Kanchenjunga through swirling East Sikkim clouds and wooden barracks.",
    vibes: ["Offbeat Places", "No Crowds", "Mountain Treks"],
    plannerQuery: "Zuluk",
  },
  {
    id: "dzongu",
    name: "Dzongu Reserve",
    state: "Sikkim",
    terrain: "Valleys & Forests",
    crowdLevel: "Very Low",
    bestMonths: "Mar – May · Oct – Dec",
    nearestHub: "Mangan, North Sikkim (1 hr drive)",
    summary:
      "Protected Lepcha homeland with bamboo bridges, hot springs, cardamom groves, and tranquil riverfront homestays.",
    vibes: ["Local Culture", "No Crowds", "Nature Trails"],
    plannerQuery: "Dzongu",
  },
  {
    id: "mechuka",
    name: "Mechuka Valley",
    state: "Arunachal Pradesh",
    terrain: "Mountains",
    crowdLevel: "Very Low",
    bestMonths: "Oct – Apr",
    nearestHub: "Aalo / Along (6 hrs drive)",
    summary:
      "High borderland bowl of wooden Memba homes, hanging suspension bridges, pine meadows, and a 400-year-old hilltop monastery.",
    vibes: ["No Crowds", "Slow Travel", "Offbeat Places"],
    plannerQuery: "Mechuka",
  },
  {
    id: "majuli",
    name: "Majuli River Island",
    state: "Assam",
    terrain: "Coast & Backwaters",
    crowdLevel: "Low",
    bestMonths: "Oct – Mar",
    nearestHub: "Nimati Ghat, Jorhat (1.5 hrs ferry)",
    summary:
      "Shifting Brahmaputra sandbar island of mask-making satras, bamboo stilt villages, handloom courtyards, and slow bicycle dykes.",
    vibes: ["Slow Travel", "Local Culture", "No Crowds"],
    plannerQuery: "Majuli",
  },
  {
    id: "nongriat-mawphlang",
    name: "Mawphlang & Mawlyngbna",
    state: "Meghalaya",
    terrain: "Valleys & Forests",
    crowdLevel: "Low",
    bestMonths: "Oct – Apr",
    nearestHub: "Shillong (1.5–2 hrs drive)",
    summary:
      "Sacred moss-hung forests, quiet village grasslands, river canyons, and fossil trails far from Cherrapunji's tour buses.",
    vibes: ["Nature Trails", "No Crowds", "Local Culture"],
    plannerQuery: "Mawphlang",
  },
  {
    id: "viswema",
    name: "Viswema & Khonoma",
    state: "Nagaland",
    terrain: "Valleys & Forests",
    crowdLevel: "Low",
    bestMonths: "Oct – Apr",
    nearestHub: "Kohima (45–60 mins drive)",
    summary:
      "Terraced stone-walled Angami villages surrounded by cloud forest, mithun pastures, and the steep bamboo approach to Dzukou.",
    vibes: ["Local Culture", "Mountain Treks", "No Crowds"],
    plannerQuery: "Khonoma",
  },
  {
    id: "padum-karsha",
    name: "Karsha & Padum (Zanskar)",
    state: "Ladakh",
    terrain: "Mountains",
    crowdLevel: "Very Low",
    bestMonths: "Jun – Sep",
    nearestHub: "Kargil via Pensi La (2 days drive)",
    summary:
      "Vast high-altitude gravel plains, glacial river confluences, and cliffside monasteries far quieter than the main Leh circuit.",
    vibes: ["No Crowds", "Stargazing", "Mountain Treks"],
    plannerQuery: "Zanskar",
  },
  {
    id: "turtuk",
    name: "Turtuk",
    state: "Ladakh",
    terrain: "Mountains",
    crowdLevel: "Low",
    bestMonths: "May – Sep",
    nearestHub: "Diskit, Nubra Valley (2.5 hrs drive)",
    summary:
      "Balti apricot-orchard village along the Shyok River with stone water channels, wooden bridges, and warm family kitchens.",
    vibes: ["Local Culture", "Slow Travel", "No Crowds"],
    plannerQuery: "Turtuk",
  },
  {
    id: "hanle",
    name: "Hanle",
    state: "Ladakh",
    terrain: "Mountains",
    crowdLevel: "Very Low",
    bestMonths: "May – Oct",
    nearestHub: "Leh via Nyoma (7–8 hrs drive)",
    summary:
      "India's premier dark-sky reserve plateau — flat golden marshlands, wild kiangs, a quiet hilltop gompa, and crystal-clear Milky Way nights.",
    vibes: ["Stargazing", "No Crowds", "Offbeat Places"],
    plannerQuery: "Hanle",
  },
  {
    id: "patalkot",
    name: "Patalkot Valley",
    state: "Madhya Pradesh",
    terrain: "Valleys & Forests",
    crowdLevel: "Very Low",
    bestMonths: "Oct – Feb",
    nearestHub: "Tamia / Chhindwara (45 mins drive)",
    summary:
      "A 1,200-foot horseshoe gorge carpeted in sal and bamboo forests where morning fog hides quiet Gond and Bharia villages.",
    vibes: ["No Crowds", "Nature Trails", "Local Culture"],
    plannerQuery: "Patalkot",
  },
  {
    id: "chanderi",
    name: "Chanderi",
    state: "Madhya Pradesh",
    terrain: "Heritage & Boulders",
    crowdLevel: "Low",
    bestMonths: "Oct – Mar",
    nearestHub: "Lalitpur Railway Station (1 hr drive)",
    summary:
      "Handloom town of rhythmic wooden looms, crumbling sandstone stepwells, hilltop forts, and unhurried evening bazaars.",
    vibes: ["Local Culture", "Slow Travel", "Train Journeys"],
    plannerQuery: "Chanderi",
  },
  {
    id: "bastar-tokapal",
    name: "Tokapal & Kanger Edge",
    state: "Chhattisgarh",
    terrain: "Valleys & Forests",
    crowdLevel: "Very Low",
    bestMonths: "Oct – Feb",
    nearestHub: "Jagdalpur (45 mins drive)",
    summary:
      "Weekly rural haats beneath tamarind trees, limestone forest creeks, and wrought-iron Bastar craft villages untouched by mass tourism.",
    vibes: ["Local Culture", "No Crowds", "Slow Travel"],
    plannerQuery: "Bastar",
  },
  {
    id: "koraput",
    name: "Koraput & Deomali Ridge",
    state: "Odisha",
    terrain: "Mountains",
    crowdLevel: "Very Low",
    bestMonths: "Oct – Feb",
    nearestHub: "Koraput Railway Station (direct diesel rail)",
    summary:
      "Red-earth Eastern Ghats plateau reached by a scenic tunnel-lined train — terraced millet hills, coffee slopes, and misty ridges.",
    vibes: ["Train Journeys", "No Crowds", "Nature Trails"],
    plannerQuery: "Koraput",
  },
  {
    id: "netarhat",
    name: "Netarhat",
    state: "Jharkhand",
    terrain: "Valleys & Forests",
    crowdLevel: "Very Low",
    bestMonths: "Oct – Mar",
    nearestHub: "Ranchi (5–6 hrs drive)",
    summary:
      "Cool Chota Nagpur pine plateau known for fiery Koel-valley sunsets, quiet red-dirt morning walks, and crisp winter air.",
    vibes: ["No Crowds", "Slow Travel", "Nature Trails"],
    plannerQuery: "Netarhat",
  },
  {
    id: "gosaba",
    name: "Gosaba (Sundarbans Edge)",
    state: "West Bengal",
    terrain: "Coast & Backwaters",
    crowdLevel: "Low",
    bestMonths: "Nov – Feb",
    nearestHub: "Canning Rail + Godkhali Ferry (2 hrs)",
    summary:
      "Car-free tidal island of brick lanes, wooden boat rides into quiet mangrove creeks, and slow rhythm governed by the tide.",
    vibes: ["Slow Travel", "No Crowds", "Train Journeys"],
    plannerQuery: "Sundarbans",
  },
  {
    id: "ghanerao",
    name: "Ghanerao",
    state: "Rajasthan",
    terrain: "Heritage & Boulders",
    crowdLevel: "Very Low",
    bestMonths: "Oct – Mar",
    nearestHub: "Falna Railway Station (1 hr drive)",
    summary:
      "Quiet Aravalli foothill village hiding cool 17th-century sandstone stepwells, dusty haveli lanes, and forested edge trails.",
    vibes: ["No Crowds", "Slow Travel", "Local Culture"],
    plannerQuery: "Ghanerao",
  },
  {
    id: "bundi",
    name: "Bundi",
    state: "Rajasthan",
    terrain: "Heritage & Boulders",
    crowdLevel: "Low",
    bestMonths: "Oct – Mar",
    nearestHub: "Kota Junction (1 hr drive)",
    summary:
      "Blue-washed lanes tucked under a dramatic hill palace, dotted with over fifty carved stepwells and almost no tour-bus rush.",
    vibes: ["Slow Travel", "Train Journeys", "Local Culture"],
    plannerQuery: "Bundi",
  },
  {
    id: "banni-dhordo",
    name: "Banni Grasslands Edge",
    state: "Gujarat",
    terrain: "Heritage & Boulders",
    crowdLevel: "Low",
    bestMonths: "Nov – Feb",
    nearestHub: "Bhuj (1.5 hrs drive)",
    summary:
      "Traditional mud-bhunga hamlets, embroidery courtyards, and silent salt-crust plains well beyond the fenced tent city.",
    vibes: ["Stargazing", "Local Culture", "No Crowds"],
    plannerQuery: "Rann of Kutch",
  },
  {
    id: "dholavira",
    name: "Dholavira",
    state: "Gujarat",
    terrain: "Heritage & Boulders",
    crowdLevel: "Low",
    bestMonths: "Nov – Feb",
    nearestHub: "Bhuj via Road to Heaven (4 hrs drive)",
    summary:
      "4,500-year-old Harappan stone reservoirs standing on an island surrounded by endless white Rann salt flats and empty skies.",
    vibes: ["Stargazing", "No Crowds", "Offbeat Places"],
    plannerQuery: "Dholavira",
  },
  {
    id: "vanakbara",
    name: "Vanakbara (Diu West)",
    state: "Gujarat",
    terrain: "Coast & Backwaters",
    crowdLevel: "Low",
    bestMonths: "Oct – Mar",
    nearestHub: "Diu Town (30 mins cycle or auto)",
    summary:
      "Working wooden-trawler harbor and quiet limestone cliffs lined with African Hoka palms far from the beach-resort strip.",
    vibes: ["Coastal Calm", "Local Culture", "Slow Travel"],
    plannerQuery: "Diu",
  },
  {
    id: "velas",
    name: "Velas Beach",
    state: "Maharashtra",
    terrain: "Coast & Backwaters",
    crowdLevel: "Very Low",
    bestMonths: "Nov – Apr (Mar for turtles)",
    nearestHub: "Mandangad / Ratnagiri (2 hrs drive)",
    summary:
      "Quiet Konkan coastal hamlet famous for community-run Olive Ridley turtle conservation, red-soil lanes, and empty dark-sand shores.",
    vibes: ["No Crowds", "Slow Travel", "Nature Trails"],
    plannerQuery: "Velas",
  },
  {
    id: "kaas-satara",
    name: "Kaas & Bamnoli Edge",
    state: "Maharashtra",
    terrain: "Valleys & Forests",
    crowdLevel: "Low",
    bestMonths: "Sep – Feb",
    nearestHub: "Satara (1 hr drive)",
    summary:
      "Quiet Sahyadri lakeside backwater and volcanic plateau offering boat rides toward Vasota Fort and misty ridge sunsets.",
    vibes: ["Nature Trails", "Slow Travel", "No Crowds"],
    plannerQuery: "Kaas Plateau",
  },
  {
    id: "gandikota",
    name: "Gandikota",
    state: "Andhra Pradesh",
    terrain: "Heritage & Boulders",
    crowdLevel: "Low",
    bestMonths: "Oct – Feb",
    nearestHub: "Jammalamadugu (30 mins auto)",
    summary:
      "Dramatic red quartzite canyon carved by the Pennar River — arrive before sunrise to share the ruined ramparts only with the wind.",
    vibes: ["Stargazing", "No Crowds", "Offbeat Places"],
    plannerQuery: "Gandikota",
  },
  {
    id: "araku-padmapuram",
    name: "Padmapuram & Araku Edge",
    state: "Andhra Pradesh",
    terrain: "Valleys & Forests",
    crowdLevel: "Low",
    bestMonths: "Oct – Mar",
    nearestHub: "Visakhapatnam (4 hrs Kirandul passenger train)",
    summary:
      "Coffee-shaded Eastern Ghats valleys reached through 58 granite tunnels on an open-window local passenger coach.",
    vibes: ["Train Journeys", "Nature Trails", "Slow Travel"],
    plannerQuery: "Araku Valley",
  },
  {
    id: "bidar",
    name: "Bidar",
    state: "Karnataka",
    terrain: "Heritage & Boulders",
    crowdLevel: "Low",
    bestMonths: "Oct – Feb",
    nearestHub: "Bidar Railway Station (direct from Hyderabad)",
    summary:
      "Iron-red laterite fort walls, quiet Bahmani arches, and tucked-away workshops crafting silver-inlaid Bidriware.",
    vibes: ["Local Culture", "Train Journeys", "No Crowds"],
    plannerQuery: "Bidar",
  },
  {
    id: "aihole",
    name: "Aihole & Pattadakal",
    state: "Karnataka",
    terrain: "Heritage & Boulders",
    crowdLevel: "Very Low",
    bestMonths: "Oct – Mar",
    nearestHub: "Badami Railway Station (1 hr bus)",
    summary:
      "Seventh-century sandstone temples standing unguarded right beside working farms, drying red chilies, and sleepy rural lanes.",
    vibes: ["No Crowds", "Local Culture", "Slow Travel"],
    plannerQuery: "Badami",
  },
  {
    id: "agumbe",
    name: "Agumbe",
    state: "Karnataka",
    terrain: "Valleys & Forests",
    crowdLevel: "Very Low",
    bestMonths: "Oct – Feb · Jul (monsoon)",
    nearestHub: "Udupi / Shivamogga (2 hrs drive)",
    summary:
      "Misty Malnad rainforest village of wooden Doddamane courtyards, kingfisher streams, and dramatic Western Ghats sunsets.",
    vibes: ["Nature Trails", "Slow Travel", "No Crowds"],
    plannerQuery: "Agumbe",
  },
  {
    id: "belekan",
    name: "Belekan & Paradise Headland",
    state: "Karnataka",
    terrain: "Coast & Backwaters",
    crowdLevel: "Very Low",
    bestMonths: "Oct – Mar",
    nearestHub: "Gokarna (20 mins walk or auto)",
    summary:
      "Quiet fishing crescent just one laterite headland south of Om Beach — fiberglass boats, rocky tide pools, and empty dawn sand.",
    vibes: ["Coastal Calm", "No Crowds", "Nature Trails"],
    plannerQuery: "Gokarna",
  },
  {
    id: "kappil",
    name: "Kappil & Edava Spit",
    state: "Kerala",
    terrain: "Coast & Backwaters",
    crowdLevel: "Low",
    bestMonths: "Oct – Mar",
    nearestHub: "Varkala (20 mins drive or coastal walk)",
    summary:
      "A narrow asphalt ribbon separating mirror-still emerald backwaters from roaring Arabian Sea surf, lined with jackfruit tea stalls.",
    vibes: ["Coastal Calm", "Slow Travel", "No Crowds"],
    plannerQuery: "Varkala",
  },
  {
    id: "marari",
    name: "Mararikulam South",
    state: "Kerala",
    terrain: "Coast & Backwaters",
    crowdLevel: "Low",
    bestMonths: "Oct – Mar",
    nearestHub: "Alappuzha / Mararikulam Station (15 mins)",
    summary:
      "Coir-weaving coastal lanes leading to wide palm-fringed sands and quiet traditional fishing mornings.",
    vibes: ["Coastal Calm", "Slow Travel", "Local Culture"],
    plannerQuery: "Alleppey",
  },
  {
    id: "valparai",
    name: "Valparai",
    state: "Tamil Nadu",
    terrain: "Valleys & Forests",
    crowdLevel: "Low",
    bestMonths: "Sep – Mar",
    nearestHub: "Pollachi (2.5 hrs via 40 hairpins)",
    summary:
      "Anamalai tea plateau surrounded by rainforest corridors where lion-tailed macaques cross empty estate roads at dusk.",
    vibes: ["Nature Trails", "No Crowds", "Slow Travel"],
    plannerQuery: "Valparai",
  },
  {
    id: "kotagiri",
    name: "Kotagiri & Longwood Shola",
    state: "Tamil Nadu",
    terrain: "Mountains",
    crowdLevel: "Low",
    bestMonths: "Oct – May",
    nearestHub: "Mettupalayam / Coonoor (1 hr drive)",
    summary:
      "The quietest Nilgiri hill town — eucalyptus-scented tea ridges and damp moss-draped trails inside native shola forests.",
    vibes: ["Nature Trails", "Slow Travel", "No Crowds"],
    plannerQuery: "Kotagiri",
  },
  {
    id: "karaikudi",
    name: "Karaikudi & Kanadukathan",
    state: "Tamil Nadu",
    terrain: "Heritage & Boulders",
    crowdLevel: "Low",
    bestMonths: "Nov – Feb",
    nearestHub: "Karaikudi Junction (direct rail)",
    summary:
      "Silent grids of Burma-teak Chettinad mansions, handmade Athangudi cement-tile workshops, and unforgettable banana-leaf lunches.",
    vibes: ["Local Culture", "Local Food", "Train Journeys"],
    plannerQuery: "Chettinad",
  },
  {
    id: "dhanushkodi",
    name: "Dhanushkodi Spit",
    state: "Tamil Nadu",
    terrain: "Coast & Backwaters",
    crowdLevel: "Low",
    bestMonths: "Oct – Mar",
    nearestHub: "Rameswaram (30 mins early bus)",
    summary:
      "Cyclone-bleached coral church ruins and empty salt-wind sandbars caught between the Gulf of Mannar and Palk Bay.",
    vibes: ["Coastal Calm", "Offbeat Places", "Slow Travel"],
    plannerQuery: "Rameswaram",
  },
  {
    id: "kolli-hills",
    name: "Kolli Hills",
    state: "Tamil Nadu",
    terrain: "Mountains",
    crowdLevel: "Low",
    bestMonths: "Sep – Mar",
    nearestHub: "Namakkal / Salem (2–3 hrs via 70 hairpins)",
    summary:
      "Eastern Ghats highland of spice groves, hidden waterfalls, and mist-wrapped forest temples far from mainstream hill stations.",
    vibes: ["Mountain Treks", "No Crowds", "Nature Trails"],
    plannerQuery: "Kolli Hills",
  },
  {
    id: "yercaud-back",
    name: "Yercaud Loop Villages",
    state: "Tamil Nadu",
    terrain: "Valleys & Forests",
    crowdLevel: "Low",
    bestMonths: "Oct – May",
    nearestHub: "Salem Junction (1.5 hrs drive)",
    summary:
      "Skip the busy lake and follow the quiet 32-km backroad loop past coffee estates, silver oaks, and sleepy Shevaroy viewpoints.",
    vibes: ["Slow Travel", "Nature Trails", "No Crowds"],
    plannerQuery: "Yercaud",
  },
  {
    id: "sainj-shangarh",
    name: "Shangarh (Sainj Valley)",
    state: "Himachal Pradesh",
    terrain: "Valleys & Forests",
    crowdLevel: "Low",
    bestMonths: "Mar – Jun · Sep – Nov",
    nearestHub: "Aut Tunnel (1.5 hrs drive)",
    summary:
      "Wide, sacred alpine meadow bordered by tall deodars and wooden temples inside the quiet Sainj side of the Great Himalayan National Park.",
    vibes: ["Slow Travel", "No Crowds", "Nature Trails"],
    plannerQuery: "Sainj Valley",
  },
  {
    id: "rakcham",
    name: "Rakcham",
    state: "Himachal Pradesh",
    terrain: "Mountains",
    crowdLevel: "Low",
    bestMonths: "May – Oct",
    nearestHub: "Sangla (45 mins drive)",
    summary:
      "Mid-valley Kinnaur hamlet perched beside the roaring Baspa River with birch trails, potato fields, and far fewer cars than Chitkul.",
    vibes: ["Mountains", "Slow Travel", "Stargazing"],
    plannerQuery: "Sangla",
  },
  {
    id: "kalpa-roghi",
    name: "Roghi Village",
    state: "Himachal Pradesh",
    terrain: "Mountains",
    crowdLevel: "Very Low",
    bestMonths: "Apr – Oct",
    nearestHub: "Reckong Peo / Kalpa (30 mins drive)",
    summary:
      "Cliffside Kinnauri village facing Kinner Kailash directly, filled with slate-roofed wooden homes and quiet apricot lanes.",
    vibes: ["No Crowds", "Slow Travel", "Mountains"],
    plannerQuery: "Kalpa",
  },
  {
    id: "jibhi-sojha",
    name: "Sojha",
    state: "Himachal Pradesh",
    terrain: "Valleys & Forests",
    crowdLevel: "Very Low",
    bestMonths: "Mar – Jun · Sep – Dec",
    nearestHub: "Aut Tunnel via Banjar (2.5 hrs drive)",
    summary:
      "Sleepy deodar ridge village just below Jalori Pass offering quiet dawn walks to Serolsar Lake without Jibhi's cafe crowds.",
    vibes: ["Nature Trails", "No Crowds", "Slow Travel"],
    plannerQuery: "Sojha",
  },
  {
    id: "darang",
    name: "Darang & Andretta",
    state: "Himachal Pradesh",
    terrain: "Valleys & Forests",
    crowdLevel: "Very Low",
    bestMonths: "Oct – Apr",
    nearestHub: "Palampur (25 mins drive)",
    summary:
      "Tea-estate streams, heritage pottery studios, and mud-walled artist cottages tucked beneath the quiet Kangra foothills.",
    vibes: ["Local Culture", "Slow Travel", "No Crowds"],
    plannerQuery: "Palampur",
  },
  {
    id: "osla",
    name: "Osla (Har Ki Dun Trail)",
    state: "Uttarakhand",
    terrain: "Mountains",
    crowdLevel: "Low",
    bestMonths: "Apr – Jun · Sep – Nov",
    nearestHub: "Sankri (12 km trek via Taluka)",
    summary:
      "Centuries-old timber-and-stone village hanging above the Supin River, known for its carved Someshwar temple and quiet dusk smoke.",
    vibes: ["Mountain Treks", "Local Culture", "No Crowds"],
    plannerQuery: "Har Ki Dun",
  },
  {
    id: "chaukori",
    name: "Chaukori",
    state: "Uttarakhand",
    terrain: "Mountains",
    crowdLevel: "Low",
    bestMonths: "Oct – May",
    nearestHub: "Kathgodam (7–8 hrs drive)",
    summary:
      "Tea-garden bowl in Pithoragarh with uninterrupted views of Nanda Kot and Panchachuli and almost no commercial traffic.",
    vibes: ["Stargazing", "Slow Travel", "No Crowds"],
    plannerQuery: "Chaukori",
  },
  {
    id: "jageshwar",
    name: "Jageshwar Dham",
    state: "Uttarakhand",
    terrain: "Valleys & Forests",
    crowdLevel: "Low",
    bestMonths: "Oct – May",
    nearestHub: "Almora (1 hr drive)",
    summary:
      "Cluster of over 120 ancient stone shrines standing silently beneath towering Himalayan deodars beside a clear mountain stream.",
    vibes: ["Nature Trails", "Local Culture", "Slow Travel"],
    plannerQuery: "Jageshwar",
  },
  {
    id: "abbott-mount",
    name: "Abbott Mount",
    state: "Uttarakhand",
    terrain: "Mountains",
    crowdLevel: "Very Low",
    bestMonths: "Oct – May",
    nearestHub: "Lohaghat / Tanakpur (3.5 hrs drive)",
    summary:
      "Tiny hillock capped with quiet colonial-era cottages, pine trails, and clear views of the Kumaon snowline.",
    vibes: ["No Crowds", "Slow Travel", "Nature Trails"],
    plannerQuery: "Abbott Mount",
  },
  {
    id: "harsil-mukhwa",
    name: "Mukhwa & Bagori",
    state: "Uttarakhand",
    terrain: "Valleys & Forests",
    crowdLevel: "Low",
    bestMonths: "Apr – Jun · Sep – Nov",
    nearestHub: "Uttarkashi (3 hrs drive)",
    summary:
      "Apple-orchard villages flanking the Bhagirathi River above Harsil, offering quiet cedar bridges and crisp mountain mornings.",
    vibes: ["Slow Travel", "No Crowds", "Nature Trails"],
    plannerQuery: "Harsil",
  },
  {
    id: "gurez",
    name: "Gurez Valley (Dawar)",
    state: "Jammu & Kashmir",
    terrain: "Mountains",
    crowdLevel: "Very Low",
    bestMonths: "Jun – Sep",
    nearestHub: "Srinagar via Razdan Pass (6 hrs drive)",
    summary:
      "Dard-Shin homeland framed by the pyramid-shaped Habba Khatoon peak, log houses, and the clear Kishenganga River.",
    vibes: ["No Crowds", "Mountain Treks", "Offbeat Places"],
    plannerQuery: "Gurez Valley",
  },
  {
    id: "lolab",
    name: "Lolab Valley",
    state: "Jammu & Kashmir",
    terrain: "Valleys & Forests",
    crowdLevel: "Very Low",
    bestMonths: "Apr – Oct",
    nearestHub: "Kupwara / Srinagar (3.5 hrs drive)",
    summary:
      "Bowl-shaped valley of walnut groves, rice paddies, and dense pine slopes where travelers rarely cross paths with a tour bus.",
    vibes: ["No Crowds", "Slow Travel", "Nature Trails"],
    plannerQuery: "Lolab Valley",
  },
  {
    id: "yuksom",
    name: "Yuksom",
    state: "Sikkim",
    terrain: "Mountains",
    crowdLevel: "Low",
    bestMonths: "Mar – May · Oct – Nov",
    nearestHub: "NJP / Bagdogra (5–6 hrs drive)",
    summary:
      "Historic first capital of Sikkim — quiet mossy monasteries, coronation throne, and peaceful cardamom-forest walks.",
    vibes: ["Mountain Treks", "Local Culture", "Slow Travel"],
    plannerQuery: "Yuksom",
  },
  {
    id: "rinchenpong",
    name: "Rinchenpong",
    state: "Sikkim",
    terrain: "Mountains",
    crowdLevel: "Very Low",
    bestMonths: "Oct – Apr",
    nearestHub: "Geyzing / Pelling (1.5 hrs drive)",
    summary:
      "Quiet West Sikkim ridge with an old British bungalow, silent forest monastery, and wide sunrise views of Kanchenjunga.",
    vibes: ["No Crowds", "Slow Travel", "Nature Trails"],
    plannerQuery: "Rinchenpong",
  },
  {
    id: "sandakphu-manebhanjan",
    name: "Tumling & Singalila Edge",
    state: "West Bengal",
    terrain: "Mountains",
    crowdLevel: "Low",
    bestMonths: "Oct – Dec · Apr – May",
    nearestHub: "NJP / Manebhanjan (4 hrs drive + ridge walk)",
    summary:
      "Borderland ridge trail where wooden teahouses wake up to four of the world's five highest peaks glowing at dawn.",
    vibes: ["Mountain Treks", "Stargazing", "No Crowds"],
    plannerQuery: "Sandakphu",
  },
  {
    id: "rishyap",
    name: "Rishyap",
    state: "West Bengal",
    terrain: "Mountains",
    crowdLevel: "Very Low",
    bestMonths: "Oct – Apr",
    nearestHub: "Lava / Kalimpong (1.5 hrs drive)",
    summary:
      "Car-free hilltop hamlet wrapped in rhododendron and fir forests with wide morning views of the Eastern Himalayas.",
    vibes: ["No Crowds", "Slow Travel", "Nature Trails"],
    plannerQuery: "Rishyap",
  },
  {
    id: "anini",
    name: "Anini (Dibang Valley)",
    state: "Arunachal Pradesh",
    terrain: "Mountains",
    crowdLevel: "Very Low",
    bestMonths: "Oct – Apr",
    nearestHub: "Roing (8–9 hrs drive)",
    summary:
      "Remote Idu Mishmi highland wrapped in cloud forest, alpine streams, and mist-veiled peaks at the far edge of the map.",
    vibes: ["No Crowds", "Offbeat Places", "Nature Trails"],
    plannerQuery: "Anini",
  },
  {
    id: "sangti",
    name: "Sangti Valley",
    state: "Arunachal Pradesh",
    terrain: "Valleys & Forests",
    crowdLevel: "Very Low",
    bestMonths: "Oct – Apr",
    nearestHub: "Dirang (45 mins drive)",
    summary:
      "Peaceful sheep-farm valley with kiwi orchards, clear shallow streams, and wintering black-necked cranes.",
    vibes: ["Slow Travel", "No Crowds", "Nature Trails"],
    plannerQuery: "Sangti Valley",
  },
  {
    id: "shnongpdeng",
    name: "Shnongpdeng (Upper Umngot)",
    state: "Meghalaya",
    terrain: "Valleys & Forests",
    crowdLevel: "Low",
    bestMonths: "Oct – Apr",
    nearestHub: "Dawki / Shillong (3 hrs drive)",
    summary:
      "Crystal-clear emerald river gorge upriver from busy Dawki — quiet bamboo camps, pebble banks, and calm morning kayaks.",
    vibes: ["Nature Trails", "No Crowds", "Slow Travel"],
    plannerQuery: "Dawki",
  },
  {
    id: "nongkhnum",
    name: "Nongkhnum River Island",
    state: "Meghalaya",
    terrain: "Coast & Backwaters",
    crowdLevel: "Very Low",
    bestMonths: "Oct – Apr",
    nearestHub: "Nongstoin / Shillong (3.5 hrs drive)",
    summary:
      "Asia's second-largest river island formed by the split Kynshi River — white sandbanks, rolling grass, and silent waterfalls.",
    vibes: ["No Crowds", "Nature Trails", "Offbeat Places"],
    plannerQuery: "Nongkhnum",
  },
  {
    id: "haflong",
    name: "Haflong & Maibang",
    state: "Assam",
    terrain: "Mountains",
    crowdLevel: "Very Low",
    bestMonths: "Oct – Mar",
    nearestHub: "New Haflong Station (scenic hill rail)",
    summary:
      "Assam's only hill station, surrounded by bamboo valleys, lake mist, Dimasa stone shrines, and a dramatic viaduct rail line.",
    vibes: ["Train Journeys", "No Crowds", "Local Culture"],
    plannerQuery: "Haflong",
  },
  {
    id: "unakoti",
    name: "Unakoti",
    state: "Tripura",
    terrain: "Heritage & Boulders",
    crowdLevel: "Very Low",
    bestMonths: "Oct – Mar",
    nearestHub: "Kumarghat Railway Station (45 mins drive)",
    summary:
      "Colossal rock-cut Shaivite bas-reliefs carved directly into a forested hillside, surrounded by moss, streams, and silence.",
    vibes: ["Offbeat Places", "No Crowds", "Local Culture"],
    plannerQuery: "Unakoti",
  },
  {
    id: "reiek",
    name: "Reiek Village",
    state: "Mizoram",
    terrain: "Valleys & Forests",
    crowdLevel: "Very Low",
    bestMonths: "Oct – Apr",
    nearestHub: "Aizawl (1.5 hrs drive)",
    summary:
      "Traditional Mizo hillside village sitting at the foot of a dramatic rocky crest overlooking clouds and forested valleys.",
    vibes: ["Local Culture", "No Crowds", "Mountain Treks"],
    plannerQuery: "Reiek",
  },
  {
    id: "kumbhalgarh-back",
    name: "Ranakpur & Narlai",
    state: "Rajasthan",
    terrain: "Heritage & Boulders",
    crowdLevel: "Low",
    bestMonths: "Oct – Mar",
    nearestHub: "Falna Railway Station (45 mins drive)",
    summary:
      "Granite boulder village tucked beneath an elephant-shaped rock hill, dotted with old stepwells and quiet evening aartis.",
    vibes: ["Slow Travel", "Local Culture", "No Crowds"],
    plannerQuery: "Narlai",
  },
  {
    id: "khimsar",
    name: "Khimsar Dunes Edge",
    state: "Rajasthan",
    terrain: "Heritage & Boulders",
    crowdLevel: "Very Low",
    bestMonths: "Oct – Mar",
    nearestHub: "Nagaur / Jodhpur (2 hrs drive)",
    summary:
      "Isolated Thar sand dunes tucked around quiet oasis ponds without Jaisalmer's jeep caravans or loud camp DJs.",
    vibes: ["Stargazing", "No Crowds", "Slow Travel"],
    plannerQuery: "Khimsar",
  },
  {
    id: "jawai-bera",
    name: "Bera (Jawai Granite Hills)",
    state: "Rajasthan",
    terrain: "Heritage & Boulders",
    crowdLevel: "Low",
    bestMonths: "Oct – Mar",
    nearestHub: "Jawai Bandh Station (25 mins drive)",
    summary:
      "Stark volcanic boulder hills overlooking a mirror-still reservoir where Rabari herders share the landscape with wild leopards.",
    vibes: ["Offbeat Places", "No Crowds", "Nature Trails"],
    plannerQuery: "Jawai",
  },
  {
    id: "mandawa-nawalgarh",
    name: "Nawalgarh (Shekhawati)",
    state: "Rajasthan",
    terrain: "Heritage & Boulders",
    crowdLevel: "Low",
    bestMonths: "Oct – Mar",
    nearestHub: "Sikar / Jhunjhunu (1 hr drive)",
    summary:
      "Open-air gallery of frescoed merchant havelis, carved wooden doors, and quiet morning chai along dusty lane corners.",
    vibes: ["Local Culture", "Slow Travel", "Train Journeys"],
    plannerQuery: "Shekhawati",
  },
  {
    id: "polo-forest",
    name: "Polo Forest (Vijaynagar)",
    state: "Gujarat",
    terrain: "Valleys & Forests",
    crowdLevel: "Low",
    bestMonths: "Sep – Feb",
    nearestHub: "Himmatnagar / Ahmedabad (3.5 hrs drive)",
    summary:
      "15th-century ruined stone temples scattered inside a quiet Aravalli dry-forest valley along the Harnav River.",
    vibes: ["Nature Trails", "No Crowds", "Local Culture"],
    plannerQuery: "Polo Forest",
  },
  {
    id: "mandvi-pingleshwar",
    name: "Pingleshwar Coast",
    state: "Gujarat",
    terrain: "Coast & Backwaters",
    crowdLevel: "Very Low",
    bestMonths: "Oct – Feb",
    nearestHub: "Mandvi / Bhuj (2 hrs drive)",
    summary:
      "Empty stretch of golden Kutch shoreline with calm evening tides, wind turbines on the horizon, and zero beach shacks.",
    vibes: ["Coastal Calm", "No Crowds", "Stargazing"],
    plannerQuery: "Mandvi",
  },
  {
    id: "maheshwar",
    name: "Maheshwar (Narmada Ghats)",
    state: "Madhya Pradesh",
    terrain: "Heritage & Boulders",
    crowdLevel: "Low",
    bestMonths: "Oct – Mar",
    nearestHub: "Indore (2 hrs drive)",
    summary:
      "Calm sandstone river ghats, silent handloom lanes weaving Maheshwari silk, and wooden boats drifting past Ahilya Fort.",
    vibes: ["Slow Travel", "Local Culture", "No Crowds"],
    plannerQuery: "Maheshwar",
  },
  {
    id: "pachmarhi-back",
    name: "Tamia & Satpura Edge",
    state: "Madhya Pradesh",
    terrain: "Valleys & Forests",
    crowdLevel: "Very Low",
    bestMonths: "Oct – Mar",
    nearestHub: "Pipariya Railway Station (1.5 hrs drive)",
    summary:
      "Red-sandstone ridges, quiet forest rest houses, and misty canyon overlooks just outside Pachmarhi's main town loop.",
    vibes: ["Nature Trails", "No Crowds", "Slow Travel"],
    plannerQuery: "Tamia",
  },
  {
    id: "sandhan-bhandardara",
    name: "Bhandardara & Ratanwadi",
    state: "Maharashtra",
    terrain: "Valleys & Forests",
    crowdLevel: "Low",
    bestMonths: "Oct – Feb",
    nearestHub: "Igatpuri Railway Station (1 hr drive)",
    summary:
      "Quiet Sahyadri reservoir encircled by the 1,000-year-old Amruteshwar stone shrine, firefly meadows, and dark stargazing nights.",
    vibes: ["Stargazing", "Nature Trails", "No Crowds"],
    plannerQuery: "Bhandardara",
  },
  {
    id: "guhagar",
    name: "Guhagar Beach",
    state: "Maharashtra",
    terrain: "Coast & Backwaters",
    crowdLevel: "Very Low",
    bestMonths: "Oct – Mar",
    nearestHub: "Chiplun Railway Station (1 hr drive)",
    summary:
      "Six-kilometer curve of quiet white-grey Konkan sand lined with casuarina trees, fishing hamlets, and red-tiled temples.",
    vibes: ["Coastal Calm", "Slow Travel", "No Crowds"],
    plannerQuery: "Guhagar",
  },
  {
    id: "dapoli-kelshi",
    name: "Kelshi Coast",
    state: "Maharashtra",
    terrain: "Coast & Backwaters",
    crowdLevel: "Very Low",
    bestMonths: "Nov – Mar",
    nearestHub: "Khed Railway Station (1.5 hrs drive)",
    summary:
      "Calm Konkan estuary and sand-dune village home to quiet Peshwa-era shrines and unhurried morning walks along the creek.",
    vibes: ["Coastal Calm", "No Crowds", "Local Culture"],
    plannerQuery: "Kelshi",
  },
  {
    id: "sirpur",
    name: "Sirpur",
    state: "Chhattisgarh",
    terrain: "Heritage & Boulders",
    crowdLevel: "Very Low",
    bestMonths: "Oct – Feb",
    nearestHub: "Raipur (2 hrs drive)",
    summary:
      "Quiet Mahanadi-bank archaeological village featuring the remarkable 7th-century red-brick Laxman Temple and calm Buddhist ruins.",
    vibes: ["No Crowds", "Local Culture", "Slow Travel"],
    plannerQuery: "Sirpur",
  },
  {
    id: "daringbadi",
    name: "Daringbadi",
    state: "Odisha",
    terrain: "Valleys & Forests",
    crowdLevel: "Low",
    bestMonths: "Oct – Feb",
    nearestHub: "Berhampur Railway Station (3.5 hrs drive)",
    summary:
      "Pine forests, coffee plantations, and cool foggy mornings on Odisha's Kandhamal plateau, with calm village markets.",
    vibes: ["Nature Trails", "No Crowds", "Slow Travel"],
    plannerQuery: "Daringbadi",
  },
  {
    id: "bhitarkanika",
    name: "Bhitarkanika Edge (Dangmal)",
    state: "Odisha",
    terrain: "Coast & Backwaters",
    crowdLevel: "Very Low",
    bestMonths: "Nov – Feb",
    nearestHub: "Bhadrak / Rajnagar (2 hrs drive + ferry)",
    summary:
      "Quiet tidal creeks and mangrove islands navigated slowly by wooden boat, rich with migratory birds and estuarine stillness.",
    vibes: ["No Crowds", "Nature Trails", "Slow Travel"],
    plannerQuery: "Bhitarkanika",
  },
  {
    id: "mccluskieganj",
    name: "McCluskieganj",
    state: "Jharkhand",
    terrain: "Valleys & Forests",
    crowdLevel: "Very Low",
    bestMonths: "Oct – Mar",
    nearestHub: "Ranchi (1.5 hrs drive or local train)",
    summary:
      "Sleepy forested settlement of old tiled bungalows, dirt tracks, and slow afternoons beside sal groves and quiet creeks.",
    vibes: ["Slow Travel", "Train Journeys", "No Crowds"],
    plannerQuery: "McCluskieganj",
  },
  {
    id: "bhadrachalam-maredumilli",
    name: "Maredumilli",
    state: "Andhra Pradesh",
    terrain: "Valleys & Forests",
    crowdLevel: "Low",
    bestMonths: "Oct – Mar",
    nearestHub: "Rajahmundry (2.5 hrs drive)",
    summary:
      "Dense Eastern Ghats bamboo and coffee hills laced with cool forest streams and quiet tribal roadside kitchens.",
    vibes: ["Nature Trails", "Local Food", "No Crowds"],
    plannerQuery: "Maredumilli",
  },
  {
    id: "lambasingi",
    name: "Lambasingi",
    state: "Andhra Pradesh",
    terrain: "Mountains",
    crowdLevel: "Low",
    bestMonths: "Nov – Feb",
    nearestHub: "Visakhapatnam (3 hrs drive)",
    summary:
      "Chilly misty plateau in the Eastern Ghats where winter fog hangs thick over coffee gardens and silent hill roads.",
    vibes: ["Nature Trails", "No Crowds", "Slow Travel"],
    plannerQuery: "Lambasingi",
  },
  {
    id: "gavi",
    name: "Gavi Forest",
    state: "Kerala",
    terrain: "Valleys & Forests",
    crowdLevel: "Very Low",
    bestMonths: "Oct – Mar",
    nearestHub: "Pathanamthitta / Vandiperiyar (2.5 hrs drive)",
    summary:
      "Eco-regulated Cardamom Hills reservoir and evergreen forest corridor with quiet misty viewpoints and calm boat mornings.",
    vibes: ["Nature Trails", "No Crowds", "Slow Travel"],
    plannerQuery: "Gavi",
  },
  {
    id: "munroe-island",
    name: "Munroe Island",
    state: "Kerala",
    terrain: "Coast & Backwaters",
    crowdLevel: "Low",
    bestMonths: "Oct – Mar",
    nearestHub: "Kollam / Munroturuttu Station (15 mins)",
    summary:
      "Cluster of eight quiet backwater islets explored by hand-paddled canoe through narrow mangrove canals instead of loud houseboats.",
    vibes: ["Coastal Calm", "Slow Travel", "Train Journeys"],
    plannerQuery: "Munroe Island",
  },
  {
    id: "meghamalai",
    name: "Meghamalai (High Wavy)",
    state: "Tamil Nadu",
    terrain: "Mountains",
    crowdLevel: "Very Low",
    bestMonths: "Sep – Mar",
    nearestHub: "Theni / Madurai (2.5 hrs drive)",
    summary:
      "Mist-soaked tea and cardamom range lined with silent reservoirs, estate bungalows, and empty forest hairpins.",
    vibes: ["No Crowds", "Nature Trails", "Slow Travel"],
    plannerQuery: "Meghamalai",
  },
  {
    id: "tranquebar",
    name: "Tharangambadi (Tranquebar)",
    state: "Tamil Nadu",
    terrain: "Coast & Backwaters",
    crowdLevel: "Very Low",
    bestMonths: "Nov – Feb",
    nearestHub: "Mayiladuthurai Junction (45 mins drive)",
    summary:
      "Sleepy Coromandel coastal town with a pastel Danish sea fort, quiet leafy lanes, and wide dawn horizons.",
    vibes: ["Coastal Calm", "Slow Travel", "Local Culture"],
    plannerQuery: "Tranquebar",
  },
  {
    id: "kalpeshwar",
    name: "Kalpeshwar (Urgam Valley)",
    state: "Uttarakhand",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Very Low",
    bestMonths: "Apr – Jun · Sep – Nov",
    nearestHub: "Helang / Joshimath (1 hr drive + short walk)",
    summary:
      "The only Panch Kedar shrine open year-round, tucked inside a quiet cave above terraced Urgam apple orchards and glacial streams.",
    vibes: ["Spiritual", "No Crowds", "Mountains"],
    plannerQuery: "Kalpeshwar",
  },
  {
    id: "madhyamaheshwar",
    name: "Madhyamaheshwar (Ransi)",
    state: "Uttarakhand",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Low",
    bestMonths: "May – Jun · Sep – Oct",
    nearestHub: "Ukhimath / Ransi (16 km trek)",
    summary:
      "Serene alpine meadow shrine facing Chaukhamba directly — reached via quiet forest trails, stone bridges, and old shepherd villages.",
    vibes: ["Spiritual", "Mountain Treks", "No Crowds"],
    plannerQuery: "Madhyamaheshwar",
  },
  {
    id: "triyuginarayan",
    name: "Triyuginarayan Temple",
    state: "Uttarakhand",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Low",
    bestMonths: "Apr – Jun · Sep – Nov",
    nearestHub: "Sonprayag / Guptkashi (45 mins drive)",
    summary:
      "Ancient stone shrine built around a perpetual sacred flame, framed by quiet Garhwal valleys and traditional timber houses.",
    vibes: ["Spiritual", "Slow Travel", "Mountains"],
    plannerQuery: "Triyuginarayan",
  },
  {
    id: "kalimath",
    name: "Kalimath Siddh Peeth",
    state: "Uttarakhand",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Very Low",
    bestMonths: "Oct – May",
    nearestHub: "Guptkashi (30 mins drive)",
    summary:
      "Peaceful riverside Shakti shrine nestled along the Saraswati stream in a quiet cedar-lined fold below the high Himalayan ridges.",
    vibes: ["Spiritual", "No Crowds", "Slow Travel"],
    plannerQuery: "Kalimath",
  },
  {
    id: "anusuya-devi",
    name: "Anusuya Devi & Atri Muni",
    state: "Uttarakhand",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Very Low",
    bestMonths: "Oct – May",
    nearestHub: "Mandal Village, Gopeshwar (5 km forest walk)",
    summary:
      "Quiet ridge shrine surrounded by oak and rhododendron woods, paired with a mossy trail leading to a tucked-away waterfall cave.",
    vibes: ["Spiritual", "Nature Trails", "No Crowds"],
    plannerQuery: "Gopeshwar",
  },
  {
    id: "makkumath",
    name: "Makkumath (Tungnath Winter Seat)",
    state: "Uttarakhand",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Very Low",
    bestMonths: "Nov – Apr",
    nearestHub: "Ukhimath (25 mins drive)",
    summary:
      "Silent stone-courtyard village where Tungnath's winter prayers are held among frost-covered ridges and distant snow peaks.",
    vibes: ["Spiritual", "No Crowds", "Stargazing"],
    plannerQuery: "Ukhimath",
  },
  {
    id: "kainchi-dham-kakrighat",
    name: "Kakrighat & Neem Karoli Edge",
    state: "Uttarakhand",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Low",
    bestMonths: "Oct – May",
    nearestHub: "Bhowali / Almora (45 mins drive)",
    summary:
      "Calm riverside meditation ashram beneath old peepal trees along the Kosi River, far quieter than the main Kainchi highway.",
    vibes: ["Spiritual", "Slow Travel", "Nature Trails"],
    plannerQuery: "Almora",
  },
  {
    id: "kasar-devi",
    name: "Kasar Devi Ridge",
    state: "Uttarakhand",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Low",
    bestMonths: "Oct – May",
    nearestHub: "Almora (25 mins drive)",
    summary:
      "Pine-scented hilltop shrine known for meditative stillness, quiet homestay verandas, and wide dawn horizons.",
    vibes: ["Spiritual", "Stargazing", "Slow Travel"],
    plannerQuery: "Kasar Devi",
  },
  {
    id: "baijnath-uk",
    name: "Baijnath (Katyuri Temples)",
    state: "Uttarakhand",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Low",
    bestMonths: "Oct – May",
    nearestHub: "Kausani / Bageshwar (45 mins drive)",
    summary:
      "12th-century Nagara-style stone shrines along the calm Gomti River, framed by green valley hills and quiet evening bells.",
    vibes: ["Spiritual", "Slow Travel", "Local Culture"],
    plannerQuery: "Baijnath Uttarakhand",
  },
  {
    id: "patal-bhuvaneshwar",
    name: "Patal Bhuvaneshwar",
    state: "Uttarakhand",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Low",
    bestMonths: "Oct – May",
    nearestHub: "Gangolihat / Pithoragarh (3 hrs drive)",
    summary:
      "Deep limestone cave shrine reached via a narrow vertical descent, surrounded by silent Kumaon deodar ridges.",
    vibes: ["Spiritual", "No Crowds", "Offbeat Places"],
    plannerQuery: "Patal Bhuvaneshwar",
  },
  {
    id: "dhari-devi",
    name: "Dhari Devi (Quiet Dawn Visit)",
    state: "Uttarakhand",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Low",
    bestMonths: "Oct – Apr",
    nearestHub: "Srinagar Garhwal (30 mins drive)",
    summary:
      "Alaknanda river shrine perched above calm emerald water — serene early in the morning before highway traffic picks up.",
    vibes: ["Spiritual", "Slow Travel", "Mountains"],
    plannerQuery: "Srinagar Garhwal",
  },
  {
    id: "tabo-monastery",
    name: "Tabo Monastery",
    state: "Himachal Pradesh",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Low",
    bestMonths: "May – Oct",
    nearestHub: "Kaza, Spiti Valley (1.5 hrs drive)",
    summary:
      "Over 1,000-year-old mud-brick monastery with ancient murals, silent meditation caves in the cliffs above, and apricot lanes.",
    vibes: ["Spiritual", "Slow Travel", "No Crowds"],
    plannerQuery: "Tabo",
  },
  {
    id: "tashi-jong",
    name: "Tashi Jong Khampagar Monastery",
    state: "Himachal Pradesh",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Very Low",
    bestMonths: "Oct – Apr",
    nearestHub: "Palampur / Baijnath (25 mins drive)",
    summary:
      "Peaceful Tibetan monastic village tucked among Kangra tea fields, offering quiet thangka galleries and prayer-flag paths.",
    vibes: ["Spiritual", "No Crowds", "Slow Travel"],
    plannerQuery: "Palampur",
  },
  {
    id: "rewalsar",
    name: "Rewalsar (Tso Pema)",
    state: "Himachal Pradesh",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Low",
    bestMonths: "Oct – Apr",
    nearestHub: "Mandi (1 hr drive)",
    summary:
      "Sacred lake revered by Buddhists, Hindus, and Sikhs alike — peaceful kora walks, cliffside caves, and fluttering prayer flags.",
    vibes: ["Spiritual", "Slow Travel", "Local Culture"],
    plannerQuery: "Rewalsar",
  },
  {
    id: "mrikula-devi",
    name: "Mrikula Devi (Udaipur Lahaul)",
    state: "Himachal Pradesh",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Very Low",
    bestMonths: "Jun – Sep",
    nearestHub: "Keylong, Lahaul (1.5 hrs drive)",
    summary:
      "Unassuming deodar-and-mud shrine sheltering extraordinarily intricate 11th-century wooden carvings in a quiet river valley.",
    vibes: ["Spiritual", "No Crowds", "Offbeat Places"],
    plannerQuery: "Lahaul Valley",
  },
  {
    id: "alchi",
    name: "Alchi Monastery",
    state: "Ladakh",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Low",
    bestMonths: "May – Sep",
    nearestHub: "Leh (1.5 hrs drive)",
    summary:
      "Flat-ground Indus-bank monastic enclave filled with willow shade, centuries-old Kashmiri-style murals, and quiet mud lanes.",
    vibes: ["Spiritual", "Slow Travel", "Local Culture"],
    plannerQuery: "Alchi",
  },
  {
    id: "phugtal",
    name: "Phugtal Monastery",
    state: "Ladakh",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Very Low",
    bestMonths: "Jun – Sep",
    nearestHub: "Padum, Zanskar (drive to Purne + 2.5 hr trek)",
    summary:
      "Honeycomb cliffside monastery built directly into a natural cavern above the turquoise Tsarap River.",
    vibes: ["Spiritual", "Mountain Treks", "No Crowds"],
    plannerQuery: "Zanskar",
  },
  {
    id: "lamayuru",
    name: "Lamayuru (Quiet Evening Kora)",
    state: "Ladakh",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Low",
    bestMonths: "May – Oct",
    nearestHub: "Leh (3 hrs drive)",
    summary:
      "Moonland-ringed monastery perched above pale eroded cliffs — quietest at dawn and dusk when tour vans have cleared.",
    vibes: ["Spiritual", "Stargazing", "No Crowds"],
    plannerQuery: "Lamayuru",
  },
  {
    id: "tashiding",
    name: "Tashiding Monastery",
    state: "Sikkim",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Very Low",
    bestMonths: "Oct – Apr",
    nearestHub: "Yuksom / Geyzing (1.5 hrs drive)",
    summary:
      "Most sacred Nyingma monastery in Sikkim, perched on a heart-shaped hilltop between the Rathong and Rangeet rivers.",
    vibes: ["Spiritual", "No Crowds", "Nature Trails"],
    plannerQuery: "Tashiding",
  },
  {
    id: "pemayangtse",
    name: "Pemayangtse & Rabdentse Ruins",
    state: "Sikkim",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Low",
    bestMonths: "Oct – Apr",
    nearestHub: "Pelling (20 mins walk)",
    summary:
      "Old hilltop monastery connected by a mossy chestnut forest footpath to Sikkim's silent ruined second capital.",
    vibes: ["Spiritual", "Nature Trails", "Slow Travel"],
    plannerQuery: "Pelling",
  },
  {
    id: "surya-pahar",
    name: "Surya Pahar",
    state: "Assam",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Very Low",
    bestMonths: "Oct – Mar",
    nearestHub: "Goalpara / Guwahati (3 hrs drive)",
    summary:
      "Quiet forested hill dotted with ancient rock-cut Shiva lingams, Jain tirthankaras, and Buddhist stupas side by side.",
    vibes: ["Spiritual", "No Crowds", "Offbeat Places"],
    plannerQuery: "Goalpara",
  },
  {
    id: "hajo",
    name: "Hajo (Hayagriva & Powa Mecca)",
    state: "Assam",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Low",
    bestMonths: "Oct – Mar",
    nearestHub: "Guwahati (1 hr drive)",
    summary:
      "Rare multi-faith hill pilgrimage town bringing Hindu, Buddhist, and Sufi shrines together above calm Brahmaputra plains.",
    vibes: ["Spiritual", "Local Culture", "Slow Travel"],
    plannerQuery: "Hajo",
  },
  {
    id: "tarapith",
    name: "Tarapith (Quiet Ghats Edge)",
    state: "West Bengal",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Low",
    bestMonths: "Oct – Feb",
    nearestHub: "Rampurhat Junction (20 mins drive)",
    summary:
      "Historic tantric pilgrimage town along the Dwarka River, deeply atmospheric in the calm pre-dawn hours.",
    vibes: ["Spiritual", "Local Culture", "Train Journeys"],
    plannerQuery: "Tarapith",
  },
  {
    id: "maluti",
    name: "Maluti Terracotta Temples",
    state: "Jharkhand",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Very Low",
    bestMonths: "Oct – Feb",
    nearestHub: "Rampurhat / Dumka (1 hr drive)",
    summary:
      "Quiet border village holding over 70 surviving 17th-century terracotta temples framed by sleepy ponds and fields.",
    vibes: ["Spiritual", "No Crowds", "Offbeat Places"],
    plannerQuery: "Maluti",
  },
  {
    id: "bateshwar-mp",
    name: "Bateshwar Temple Complex",
    state: "Madhya Pradesh",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Very Low",
    bestMonths: "Oct – Mar",
    nearestHub: "Morena / Gwalior (1.5 hrs drive)",
    summary:
      "Nearly 200 restored sandstone shrines rising silently across a rocky Chambal hillside with almost zero crowds.",
    vibes: ["Spiritual", "No Crowds", "Slow Travel"],
    plannerQuery: "Bateshwar Morena",
  },
  {
    id: "amarkantak",
    name: "Amarkantak (Narmada Origin)",
    state: "Madhya Pradesh",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Low",
    bestMonths: "Oct – Mar",
    nearestHub: "Pendra Road Railway Station (1 hr drive)",
    summary:
      "Forested Maikal highland where the Narmada begins — quiet stone kunds, Kalachuri shrines, and cool sal-tree walks.",
    vibes: ["Spiritual", "Nature Trails", "Slow Travel"],
    plannerQuery: "Amarkantak",
  },
  {
    id: "omkareshwar-parikrama",
    name: "Omkareshwar (Parikrama Edge)",
    state: "Madhya Pradesh",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Low",
    bestMonths: "Oct – Mar",
    nearestHub: "Indore / Mortakka Station (2 hrs drive)",
    summary:
      "Sacred Om-shaped Narmada island whose quiet 7-km forest parikrama trail slips past ancient shrines and river vistas.",
    vibes: ["Spiritual", "Slow Travel", "Train Journeys"],
    plannerQuery: "Omkareshwar",
  },
  {
    id: "nemawar",
    name: "Nemawar (Siddheshwar Ghat)",
    state: "Madhya Pradesh",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Very Low",
    bestMonths: "Oct – Mar",
    nearestHub: "Harda / Indore (3 hrs drive)",
    summary:
      "Unfussy Narmada river town marking the river's geographical midpoint, anchored by a towering 10th-century sandstone shrine.",
    vibes: ["Spiritual", "No Crowds", "Slow Travel"],
    plannerQuery: "Nemawar",
  },
  {
    id: "rajim",
    name: "Rajim (Mahanadi Sangam)",
    state: "Chhattisgarh",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Very Low",
    bestMonths: "Oct – Feb",
    nearestHub: "Raipur (1.5 hrs drive)",
    summary:
      "Peaceful confluence of three rivers anchored by the 8th-century Rajiv Lochan shrine and calm sunset stone ghats.",
    vibes: ["Spiritual", "No Crowds", "Slow Travel"],
    plannerQuery: "Rajim",
  },
  {
    id: "nrisinghanath",
    name: "Nrisinghanath & Harishankar",
    state: "Odisha",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Very Low",
    bestMonths: "Oct – Feb",
    nearestHub: "Balangir / Sambalpur (3 hrs drive)",
    summary:
      "Twin pilgrimage shrines on opposite slopes of the Gandhamardan Hills linked by cool forest streams and medicinal trails.",
    vibes: ["Spiritual", "Nature Trails", "No Crowds"],
    plannerQuery: "Nrisinghanath",
  },
  {
    id: "taratarini",
    name: "Tara Tarini Hill Shrine",
    state: "Odisha",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Low",
    bestMonths: "Oct – Feb",
    nearestHub: "Berhampur Railway Station (45 mins drive)",
    summary:
      "Hilltop Shakti peeth overlooking the calm curves of the Rushikulya River and wide southern Odisha plains.",
    vibes: ["Spiritual", "Slow Travel", "Train Journeys"],
    plannerQuery: "Berhampur",
  },
  {
    id: "osian",
    name: "Osian Desert Shrines",
    state: "Rajasthan",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Low",
    bestMonths: "Oct – Mar",
    nearestHub: "Jodhpur (1.5 hrs drive or train)",
    summary:
      "Intricately carved 8th-century Jain and Hindu sandstone temples rising quietly out of pale Thar edge dunes.",
    vibes: ["Spiritual", "Stargazing", "Slow Travel"],
    plannerQuery: "Osian",
  },
  {
    id: "ranakpur",
    name: "Ranakpur (Quiet Morning)",
    state: "Rajasthan",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Low",
    bestMonths: "Oct – Mar",
    nearestHub: "Falna Railway Station (1 hr drive)",
    summary:
      "1,444 uniquely carved white marble pillars resting inside a silent, wooded Aravalli valley.",
    vibes: ["Spiritual", "Slow Travel", "No Crowds"],
    plannerQuery: "Ranakpur",
  },
  {
    id: "nagda",
    name: "Nagda (Sahastra Bahu)",
    state: "Rajasthan",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Very Low",
    bestMonths: "Oct – Mar",
    nearestHub: "Udaipur (45 mins drive)",
    summary:
      "10th-century carved sandstone temples standing quietly beside a lotus lake just beyond the main Eklingji road.",
    vibes: ["Spiritual", "No Crowds", "Slow Travel"],
    plannerQuery: "Udaipur",
  },
  {
    id: "modhera-sun",
    name: "Modhera Sun Temple",
    state: "Gujarat",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Low",
    bestMonths: "Oct – Mar",
    nearestHub: "Mehsana / Ahmedabad (2 hrs drive)",
    summary:
      "Symmetrical 11th-century sandstone shrine and stepped Surya Kund built cleanly to catch the equinox dawn.",
    vibes: ["Spiritual", "Slow Travel", "Offbeat Places"],
    plannerQuery: "Modhera",
  },
  {
    id: "palitana-shatrunjaya",
    name: "Palitana (Dawn Climb)",
    state: "Gujarat",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Low",
    bestMonths: "Nov – Feb",
    nearestHub: "Bhavnagar (1.5 hrs drive)",
    summary:
      "Nearly 900 marble shrines crowning Shatrunjaya Hill — peaceful and glowing pale gold when climbed before sunrise.",
    vibes: ["Spiritual", "Slow Travel", "Mountains"],
    plannerQuery: "Palitana",
  },
  {
    id: "taranga",
    name: "Taranga Hill",
    state: "Gujarat",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Very Low",
    bestMonths: "Oct – Mar",
    nearestHub: "Mehsana / Visnagar (1.5 hrs drive)",
    summary:
      "Quiet Aravalli ridge holding a grand 12th-century sandstone Jain temple surrounded by caves and wind-swept boulders.",
    vibes: ["Spiritual", "No Crowds", "Offbeat Places"],
    plannerQuery: "Taranga Hill",
  },
  {
    id: "khuldabad",
    name: "Khuldabad Sufi Shrines",
    state: "Maharashtra",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Low",
    bestMonths: "Oct – Mar",
    nearestHub: "Chhatrapati Sambhajinagar (45 mins drive)",
    summary:
      "Calm plateau town of quiet stone dargahs, neem-shaded courtyards, and meditative evenings just minutes from Ellora.",
    vibes: ["Spiritual", "Slow Travel", "Local Culture"],
    plannerQuery: "Ellora",
  },
  {
    id: "lonar-daitya",
    name: "Lonar Crater Shrines",
    state: "Maharashtra",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Very Low",
    bestMonths: "Oct – Feb",
    nearestHub: "Jalna / Aurangabad (3.5 hrs drive)",
    summary:
      "Ancient Hemadpanti temples tucked silently inside the forested rim of a 50,000-year-old meteorite crater lake.",
    vibes: ["Spiritual", "No Crowds", "Nature Trails"],
    plannerQuery: "Lonar Crater",
  },
  {
    id: "ramtek",
    name: "Ramtek Hill Temples",
    state: "Maharashtra",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Low",
    bestMonths: "Oct – Feb",
    nearestHub: "Nagpur (1 hr drive)",
    summary:
      "Quiet hilltop cluster of whitewashed shrines and old stepped pathways overlooking forested Vidarbha plains.",
    vibes: ["Spiritual", "Slow Travel", "No Crowds"],
    plannerQuery: "Ramtek",
  },
  {
    id: "bhimashankar-back",
    name: "Bhimashankar (Forest Trail)",
    state: "Maharashtra",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Low",
    bestMonths: "Oct – Mar",
    nearestHub: "Pune / Karjat (3 hrs drive)",
    summary:
      "Jyotirlinga shrine tucked inside a misty Sahyadri wildlife sanctuary lined with giant squirrels and shaded sacred groves.",
    vibes: ["Spiritual", "Nature Trails", "Mountains"],
    plannerQuery: "Bhimashankar",
  },
  {
    id: "sringeri",
    name: "Sringeri & Vidyashankara",
    state: "Karnataka",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Low",
    bestMonths: "Oct – Mar",
    nearestHub: "Chikkamagaluru / Udupi (2.5 hrs drive)",
    summary:
      "Peaceful Malnad riverside temple complex along the Tunga River with quiet morning chants and surrounding green hills.",
    vibes: ["Spiritual", "Slow Travel", "Nature Trails"],
    plannerQuery: "Sringeri",
  },
  {
    id: "shravanabelagola",
    name: "Shravanabelagola (Vindhyagiri)",
    state: "Karnataka",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Low",
    bestMonths: "Oct – Mar",
    nearestHub: "Hassan (1 hr drive)",
    summary:
      "Barefoot granite climb to the serene 58-foot Gommateshwara monolith looking across quiet coconut groves and ponds.",
    vibes: ["Spiritual", "Slow Travel", "No Crowds"],
    plannerQuery: "Shravanabelagola",
  },
  {
    id: "melukote",
    name: "Melukote",
    state: "Karnataka",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Low",
    bestMonths: "Oct – Mar",
    nearestHub: "Mysuru / Mandya (1.5 hrs drive)",
    summary:
      "Rocky hilltop town of calm stepped kalyani tanks, old sanskrit libraries, and quiet traditional stone streets.",
    vibes: ["Spiritual", "Local Culture", "Slow Travel"],
    plannerQuery: "Melukote",
  },
  {
    id: "mahanandi",
    name: "Mahanandi",
    state: "Andhra Pradesh",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Low",
    bestMonths: "Oct – Feb",
    nearestHub: "Nandyal Railway Station (30 mins drive)",
    summary:
      "Ancient temple nestled on the edge of the Nallamala forest, known for its crystal-clear perennial spring-fed stone pools.",
    vibes: ["Spiritual", "Nature Trails", "Train Journeys"],
    plannerQuery: "Nandyal",
  },
  {
    id: "ahobilam",
    name: "Ahobilam (Upper Forest Shrines)",
    state: "Andhra Pradesh",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Very Low",
    bestMonths: "Oct – Feb",
    nearestHub: "Allagadda / Nandyal (1.5 hrs drive)",
    summary:
      "Nine Narasimha shrines scattered across quiet rocky gorges, waterfalls, and dense Nallamala forest footpaths.",
    vibes: ["Spiritual", "Mountain Treks", "No Crowds"],
    plannerQuery: "Ahobilam",
  },
  {
    id: "ramappa",
    name: "Ramappa Temple (Palampet)",
    state: "Telangana",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Low",
    bestMonths: "Oct – Feb",
    nearestHub: "Warangal (1.5 hrs drive)",
    summary:
      "UNESCO-listed 13th-century Kakatiya star-shaped shrine built with floating bricks in a serene lake-framed village.",
    vibes: ["Spiritual", "Slow Travel", "No Crowds"],
    plannerQuery: "Warangal",
  },
  {
    id: "thirunelli",
    name: "Thirunelli Temple",
    state: "Kerala",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Low",
    bestMonths: "Oct – Mar",
    nearestHub: "Mananthavady, Wayanad (1 hr drive)",
    summary:
      "Remote Brahmagiri-foothill stone temple reached through silent elephant-corridor forest, beside the spring-fed Papanasini stream.",
    vibes: ["Spiritual", "Nature Trails", "No Crowds"],
    plannerQuery: "Thirunelli",
  },
  {
    id: "skandashramam",
    name: "Skandashramam & Virupaksha Cave",
    state: "Tamil Nadu",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Low",
    bestMonths: "Nov – Feb",
    nearestHub: "Tiruvannamalai (20–30 min uphill walk)",
    summary:
      "Quiet stone meditation caves perched partway up Arunachala Hill, shaded by old trees and overlooking the temple town below.",
    vibes: ["Spiritual", "Slow Travel", "No Crowds"],
    plannerQuery: "Tiruvannamalai",
  },
  {
    id: "darasuram",
    name: "Airavatesvara (Darasuram)",
    state: "Tamil Nadu",
    terrain: "Spiritual & Sacred",
    crowdLevel: "Low",
    bestMonths: "Nov – Feb",
    nearestHub: "Kumbakonam Railway Station (15 mins drive)",
    summary:
      "Delicate 12th-century Chola granite shrine with musical stone steps and almost none of Thanjavur's tour-bus crowds.",
    vibes: ["Spiritual", "Slow Travel", "Train Journeys"],
    plannerQuery: "Kumbakonam",
  },
];

const TERRAINS: Terrain[] = [
  "All",
  "Mountains",
  "Valleys & Forests",
  "Coast & Backwaters",
  "Heritage & Boulders",
  "Spiritual & Sacred",
];

export default function OffbeatPlacesView({
  darkMode,
  onOpenPlanner,
  onOpenAddExperience,
}: {
  darkMode: boolean;
  onOpenPlanner: (destination: string) => void;
  onOpenAddExperience: () => void;
}) {
  const [selectedTerrain, setSelectedTerrain] = useState<Terrain>("All");
  const [search, setSearch] = useState("");
  const [savedIds, setSavedIds] = useState<string[]>([]);

  const toggleSave = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const filteredPlaces = OFFBEAT_PLACES.filter((place) => {
    const matchesTerrain =
      selectedTerrain === "All" || place.terrain === selectedTerrain;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      place.name.toLowerCase().includes(q) ||
      place.state.toLowerCase().includes(q) ||
      place.summary.toLowerCase().includes(q) ||
      place.vibes.some((v) => v.toLowerCase().includes(q));
    return matchesTerrain && matchesSearch;
  });

  const cardClass = darkMode
    ? "bg-[#181C1A]/90 border-[#C9A24D]/20"
    : "bg-[#FAF7F0] border-[#065F46]/15 shadow-sm";

  const inputClass = darkMode
    ? "bg-[#141716] border-[#C9A24D]/30 focus:border-[#C9A24D] text-[#F5F0E6]"
    : "bg-white border-[#065F46]/25 focus:border-[#065F46] text-[#18181B]";

  return (
    <div className="relative z-10 w-full max-w-5xl mx-auto text-left">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7 pb-5 border-b border-[#C9A24D]/20">
        <div>
          <span className="font-[family-name:var(--font-space-mono)] text-xs uppercase tracking-[0.25em] text-[#C9A24D]">
            Offbeat Places
          </span>
          <h1 className="font-[family-name:var(--font-playfair)] text-3xl sm:text-4xl font-semibold mt-1">
            Quiet Trails &amp; Hidden Corners
          </h1>
          <p className="text-sm opacity-70 mt-1.5">
            {OFFBEAT_PLACES.length} low-crowd destinations worth the detour — verified for peace, local character, and unhurried travel.
          </p>
        </div>

        <button
          onClick={onOpenAddExperience}
          className="px-5 py-2.5 rounded-full text-xs font-semibold bg-[#065F46] hover:bg-[#047857] text-[#F5F0E6] border border-[#C9A24D]/40 transition shrink-0 self-start sm:self-auto"
        >
          + Submit an Offbeat Spot
        </button>
      </div>

      {/* Search & Terrain Filters */}
      <div className={`p-5 rounded-xl border mb-7 space-y-4 ${cardClass}`}>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by place, state, or vibe (e.g., Uttarakhand, spiritual, quiet)..."
          className={`w-full px-4 py-2.5 rounded-full text-sm outline-none border ${inputClass}`}
        />

        <div className="flex flex-wrap gap-2">
          {TERRAINS.map((terrain) => {
            const active = selectedTerrain === terrain;
            return (
              <button
                key={terrain}
                onClick={() => setSelectedTerrain(terrain)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition ${
                  active
                    ? "bg-[#065F46] text-[#F5F0E6] border-[#C9A24D]"
                    : darkMode
                    ? "border-[#C9A24D]/25 opacity-75 hover:opacity-100"
                    : "border-[#065F46]/25 opacity-75 hover:opacity-100"
                }`}
              >
                {terrain}
              </button>
            );
          })}
        </div>
      </div>

      {/* Offbeat Cards Grid */}
      {filteredPlaces.length === 0 ? (
        <div className={`p-8 rounded-xl border text-center ${cardClass}`}>
          <p className="text-sm opacity-70">
            No offbeat spots match &ldquo;{search}&rdquo; in this category yet.
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {filteredPlaces.map((place) => {
            const isSaved = savedIds.includes(place.id);
            return (
              <div
                key={place.id}
                className={`p-6 rounded-xl border flex flex-col justify-between transition hover:border-[#C9A24D]/55 ${cardClass}`}
              >
                <div>
                  {/* Top Row: State + Crowd Badge */}
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <span className="font-[family-name:var(--font-space-mono)] text-[11px] uppercase tracking-widest text-[#C9A24D]">
                      {place.state} · {place.terrain}
                    </span>
                    <span className="font-[family-name:var(--font-space-mono)] text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#065F46]/30 text-[#C9A24D] border border-[#C9A24D]/30 shrink-0">
                      Crowd: {place.crowdLevel}
                    </span>
                  </div>

                  {/* Place Name */}
                  <h2 className="font-[family-name:var(--font-playfair)] text-2xl font-semibold mb-2">
                    {place.name}
                  </h2>

                  {/* Description */}
                  <p className="text-sm opacity-80 leading-relaxed mb-4">
                    {place.summary}
                  </p>

                  {/* Vibe Tags */}
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {place.vibes.map((vibe) => (
                      <span
                        key={vibe}
                        className={`text-xs px-2.5 py-1 rounded-full border ${
                          darkMode
                            ? "border-[#C9A24D]/25 opacity-80"
                            : "border-[#065F46]/25 opacity-80"
                        }`}
                      >
                        {vibe}
                      </span>
                    ))}
                  </div>

                  {/* Practical Field Notes */}
                  <div className="text-xs space-y-1.5 pt-3 border-t border-[#C9A24D]/15 opacity-80">
                    <p>
                      <span className="font-[family-name:var(--font-space-mono)] text-[#C9A24D]">
                        BEST TIME:
                      </span>{" "}
                      {place.bestMonths}
                    </p>
                    <p>
                      <span className="font-[family-name:var(--font-space-mono)] text-[#C9A24D]">
                        REACH VIA:
                      </span>{" "}
                      {place.nearestHub}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2.5 mt-5 pt-2">
                  <button
                    onClick={() => onOpenPlanner(place.plannerQuery)}
                    className="flex-1 py-2.5 rounded-full text-xs font-semibold bg-[#C9A24D] hover:bg-[#d8b566] text-[#141716] transition"
                  >
                    Open Field Guide →
                  </button>
                  <button
                    onClick={() => toggleSave(place.id)}
                    className={`px-4 py-2.5 rounded-full text-xs font-semibold border transition ${
                      isSaved
                        ? "bg-[#065F46] text-[#F5F0E6] border-[#C9A24D]"
                        : darkMode
                        ? "border-[#C9A24D]/30 hover:border-[#C9A24D]"
                        : "border-[#065F46]/30 hover:border-[#065F46]"
                    }`}
                  >
                    {isSaved ? "✓ Saved" : "Save"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}