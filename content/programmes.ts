import type { Programme } from "@/lib/types/content";
import { bold, doc, p, h2, ul } from "@/lib/richtext-builders";
import { statByKey } from "@/content/statistics";

/**
 * Thrust areas and initiatives (FR-020 to FR-023).
 * Source: docs/ShayogDetails.pdf pages 3-9. Text is lightly edited for spelling only.
 */
const img = (path: string, alt: string) => ({ src: `/images/org/programmes/${path}`, alt });
const stats = (...keys: string[]) => keys.map((k) => statByKey(k)!).filter(Boolean);

export const programmes: Programme[] = [
  {
    slug: "education",
    name: "Education",
    summary:
      "Improving classroom learning, foundational literacy and access to opportunity for children in government schools.",
    heroImage: img(
      "education/bal-kalarav.jpg",
      "A brightly painted classroom with educational kits set up under the Bal Kalarav project",
    ),
    body: doc(
      p(
        "Education is at the heart of Sahyog Vikas Foundation's work. We support schools with better teaching-learning materials, engaging classrooms and help for students preparing for competitive exams, so that every child can build strong foundations.",
      ),
      h2("What we do"),
      ul(
        [bold("Better learning materials: "), "effective teaching-learning materials (TLM) for classrooms."],
        [bold("Foundational skills: "), "helping students read, write and speak with confidence."],
        [bold("Scholarships: "), "support for students preparing for competitive exams."],
        [bold("Engaging classrooms: "), "educational kits, drawing materials and creative resources."],
      ),
    ),
    stats: stats("schools"),
    subProgrammes: [
      {
        slug: "svanubhav",
        name: "Svanubhav Project",
        summary: "Creating effective teaching-learning materials (TLM) to enhance classroom learning.",
        image: img(
          "education/svanubhav.jpg",
          "Teaching-learning material installation outside a school under the Svanubhav project",
        ),
      },
      {
        slug: "nipun",
        name: "Nipun Project",
        summary: "Ensuring students achieve foundational skills in reading, writing, and speaking.",
        image: img(
          "education/nipun.jpg",
          "Students working on reading and writing activities in a Nipun project class",
        ),
      },
      {
        slug: "luxyavedh",
        name: "Luxyavedh Project",
        summary: "A scholarship initiative supporting students preparing for competitive exams.",
        image: img(
          "education/luxyavedh.jpg",
          "Students sitting on the floor writing an exam under the Luxyavedh scholarship project",
        ),
      },
      {
        slug: "bal-kalarav",
        name: "Bal Kalarav Project",
        summary:
          "Establishing engaging classrooms with educational kits, drawing materials, and creative resources.",
        image: img(
          "education/bal-kalarav.jpg",
          "A colourful Bal Kalarav classroom with painted walls and learning kits",
        ),
      },
    ],
  },
  {
    slug: "health",
    name: "Health",
    summary:
      "Nutrition awareness, eye camps, support for TB patients and open-air gyms for healthier communities.",
    heroImage: img("health/open-air-gyms.jpg", "Open-air gym equipment installed in a community space"),
    body: doc(
      p(
        "Our health initiatives bring basic care, awareness and fitness closer to communities, with a focus on nutrition, eye health and recovery support for patients.",
      ),
      h2("What we do"),
      ul(
        [bold("Nutrition training: "), "workshops on balanced diets and nutritional needs."],
        [bold("Health camps: "), "eye camps for community members and schools, with free spectacles."],
        [bold("TB patient support: "), "essential kits for tuberculosis patients during recovery."],
        [bold("Open-air gyms: "), "accessible community fitness spaces."],
      ),
    ),
    stats: [],
    subProgrammes: [
      {
        slug: "nutrition-training",
        name: "Nutrition Training",
        summary: "Conducting workshops to educate communities on balanced diets and nutritional needs.",
        image: img(
          "health/nutrition-training.png",
          "Community members attending a nutrition training session in a hall",
        ),
      },
      {
        slug: "health-camps",
        name: "Health Camps",
        summary: "Eye camps for community members and schools, with free spectacles distribution.",
        image: img(
          "health/health-camps.jpg",
          "People being screened at an outdoor eye camp next to a medical van",
        ),
      },
      {
        slug: "tb-patient-support",
        name: "TB Patient Support",
        summary: "Providing essential kits to tuberculosis patients for recovery.",
        image: img(
          "health/tb-patient-support.jpg",
          "Volunteers handing over nutrition kits for tuberculosis patients",
        ),
      },
      {
        slug: "open-air-gyms",
        name: "Open-Air Gyms",
        summary: "Promoting fitness through the development of accessible community gym spaces.",
        image: img("health/open-air-gyms.jpg", "Outdoor fitness equipment in a public garden"),
      },
    ],
  },
  {
    slug: "water-conservation",
    name: "Water Conservation",
    summary: "Rainwater harvesting, pond revival, Water ATMs and awareness to secure water for the future.",
    heroImage: img(
      "water-conservation/pond-development.jpg",
      "A revived village pond surrounded by greenery",
    ),
    body: doc(
      p(
        "Water security is essential for rural communities. We help villages capture rainwater, revive ponds, recharge groundwater and use water wisely.",
      ),
      h2("What we do"),
      ul(
        [bold("Rainwater harvesting wells: "), "systems to capture and store rainwater for sustainable use."],
        [
          bold("Pond development: "),
          "reviving local ponds to store water, recharge groundwater and support biodiversity.",
        ],
        [bold("Water ATM: "), "a new way of building water awareness in the community."],
        [bold("Workshops: "), "awareness programmes on efficient water use and conservation."],
      ),
    ),
    stats: [],
    subProgrammes: [
      {
        slug: "rainwater-harvesting-wells",
        name: "Rainwater Harvesting Wells",
        summary: "Establishing systems to capture and store rainwater for sustainable use.",
        image: img(
          "water-conservation/rainwater-harvesting-wells.jpg",
          "A rainwater harvesting structure built at a school",
        ),
      },
      {
        slug: "pond-development",
        name: "Pond Development",
        summary:
          "Reviving and beautifying local ponds to enhance water storage, recharge groundwater, and support biodiversity.",
        image: img("water-conservation/pond-development.jpg", "A large revived pond with a paved embankment"),
      },
      {
        slug: "water-atm",
        name: "Water ATM",
        summary: "Introducing a new concept for water awareness in the community.",
        image: img("water-conservation/water-atm.jpg", "A Water ATM kiosk installed in a village"),
      },
      {
        slug: "water-conservation-workshops",
        name: "Workshops on Water Conservation",
        summary:
          "Conducting awareness programmes to promote efficient water usage and conservation practices in communities.",
        image: img(
          "water-conservation/water-workshops.jpg",
          "Women taking part in a water conservation workshop",
        ),
      },
    ],
  },
  {
    slug: "waste-management",
    name: "Waste Management",
    summary: "Drainage for liquid waste and recycling campaigns to cut plastic use in rural areas.",
    heroImage: img(
      "waste-management/plastic-waste-management.jpg",
      "A painted awareness wall about plastic waste at a school",
    ),
    body: doc(
      p(
        "Clean villages are healthier villages. We build drainage systems for liquid waste and run recycling and awareness campaigns to reduce plastic use.",
      ),
      h2("What we do"),
      ul(
        [bold("Liquid waste management: "), "effective drainage systems in rural areas."],
        [bold("Plastic waste management: "), "recycling and awareness campaigns to reduce plastic use."],
      ),
    ),
    stats: [],
    subProgrammes: [
      {
        slug: "liquid-waste-management",
        name: "Liquid Waste Management",
        summary: "Developing effective drainage systems in rural areas.",
        image: img(
          "waste-management/liquid-waste-management.png",
          "Construction of a drainage line in a village",
        ),
      },
      {
        slug: "plastic-waste-management",
        name: "Plastic Waste Management",
        summary: "Promoting recycling and awareness campaigns to reduce plastic use.",
        image: img(
          "waste-management/plastic-waste-management.jpg",
          "Students near a painted plastic-waste awareness wall",
        ),
      },
    ],
  },
  {
    slug: "environment-conservation",
    name: "Environment Conservation",
    summary: "Plantation drives, solar streetlights and awareness to protect natural resources.",
    heroImage: img(
      "environment-conservation/hariyaru-halol.jpg",
      "Community members planting saplings during the Hariyaru Halol programme",
    ),
    body: doc(
      p(
        "We work with communities to increase green cover, adopt clean energy and protect natural resources for future generations.",
      ),
      h2("What we do"),
      ul(
        [
          bold("Hariyaru Halol Programme: "),
          "a community-driven plantation initiative to enhance greenery and environmental awareness.",
        ],
        [
          bold("Workshops: "),
          "sessions on sustainable practices, pollution control and preserving natural resources.",
        ],
        [bold("Solar lights: "), "more than 2,000 solar streetlights installed in rural areas."],
        [bold("Day celebrations: "), "World Environment Day, Earth Day and Water Day awareness drives."],
      ),
    ),
    stats: stats("solar-lights"),
    subProgrammes: [
      {
        slug: "hariyaru-halol",
        name: "Hariyaru Halol Programme",
        summary: "A community-driven plantation initiative to enhance greenery and environmental awareness.",
        image: img(
          "environment-conservation/hariyaru-halol.jpg",
          "Volunteers planting a sapling under the Hariyaru Halol programme",
        ),
      },
      {
        slug: "environment-workshops",
        name: "Workshops on Environment Conservation",
        summary:
          "Organising sessions to educate communities about sustainable practices, pollution control, and the importance of preserving natural resources.",
        image: img(
          "environment-conservation/environment-workshops.jpg",
          "Children taking part in an environment workshop in a classroom",
        ),
      },
      {
        slug: "solar-lights",
        name: "Solar Lights Project",
        summary:
          "Installed more than 2,000 solar streetlights in rural areas, promoting sustainable energy and safer communities.",
        image: img("environment-conservation/solar-lights.png", "A solar streetlight installed in a village"),
      },
      {
        slug: "day-celebrations",
        name: "Day Celebrations",
        summary:
          "Observing key environmental events such as World Environment Day, Earth Day, and Water Day with awareness drives.",
        image: img(
          "environment-conservation/day-celebrations.jpg",
          "Students gathered for an environment day celebration",
        ),
      },
    ],
  },
  {
    slug: "infrastructure-development",
    name: "Infrastructure Development",
    summary: "Child-friendly schools, digital classrooms, Anganwadi upgrades and utility centres.",
    heroImage: img(
      "infrastructure-development/child-friendly-schools.jpg",
      "A newly painted child-friendly school building",
    ),
    body: doc(
      p(
        "Good infrastructure makes learning and community life easier. We upgrade schools, early-childhood centres and community spaces, with more than 50 infrastructure developments to date.",
      ),
      h2("What we do"),
      ul(
        [
          bold("Child-friendly schools: "),
          "sanitation blocks, wall painting, classrooms and campus development.",
        ],
        [bold("Digital classrooms: "), "modern technology to enhance teaching and learning."],
        [bold("Anganwadi development: "), "upgraded infrastructure for early childhood education centres."],
        [bold("Utility centres: "), "multipurpose centres for community gatherings and resource access."],
      ),
    ),
    stats: stats("infrastructure"),
    subProgrammes: [
      {
        slug: "child-friendly-schools",
        name: "Child-Friendly Schools",
        summary:
          "Creating learning environments for children through sanitation blocks, wall painting, classrooms and campus development.",
        image: img(
          "infrastructure-development/child-friendly-schools.jpg",
          "A school building painted in bright colours",
        ),
      },
      {
        slug: "digital-classrooms",
        name: "Digital Classrooms",
        summary: "Equipping classrooms with modern technology to enhance teaching and learning experiences.",
        image: img(
          "infrastructure-development/digital-classrooms.jpg",
          "A digital classroom with a projector screen and new desks",
        ),
      },
      {
        slug: "anganwadi-development",
        name: "Anganwadi Development",
        summary: "Upgrading infrastructure for early childhood education centres.",
        image: img(
          "infrastructure-development/anganwadi-development.jpg",
          "Young children in a renovated Anganwadi centre",
        ),
      },
      {
        slug: "infrastructure-utility-centres",
        name: "Utility Centres",
        summary: "Establishing multipurpose centres for community gatherings and resource accessibility.",
        image: img(
          "infrastructure-development/utility-centres.jpg",
          "A community utility centre building at sunset",
        ),
      },
    ],
  },
  {
    slug: "community-development",
    name: "Community Development",
    summary: "Utility and SPACE centres that bring people together for skill-building and training.",
    heroImage: img(
      "community-development/space-centres.jpg",
      "Women taking part in an activity outside a SPACE centre",
    ),
    body: doc(
      p(
        "Strong communities need shared spaces. We set up centres where people can meet, learn new skills and take part in training that helps them grow.",
      ),
      h2("What we do"),
      ul(
        [
          bold("Utility centres: "),
          "multipurpose centres for community gatherings and skill-building activities.",
        ],
        [bold("SPACE centres: "), "specialised hubs for training and workshops that empower the community."],
      ),
    ),
    stats: [],
    subProgrammes: [
      {
        slug: "utility-centres",
        name: "Utility Centres",
        summary: "Establishing multipurpose centres for community gatherings and skill-building activities.",
        image: img(
          "community-development/utility-centres.jpg",
          "Women attending a meeting at a community utility centre",
        ),
      },
      {
        slug: "space-centres",
        name: "SPACE Centres",
        summary: "Specialised hubs for training and workshops aimed at empowering the community.",
        image: img(
          "community-development/space-centres.jpg",
          "Participants exercising together outside a SPACE centre",
        ),
      },
    ],
  },
];

export const programmeBySlug = (slug: string) => programmes.find((pr) => pr.slug === slug);
