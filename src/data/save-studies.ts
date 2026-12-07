import type { Save, SaveEvidence } from './saves';

const montra = 'https://ingotui.com/components/montra-dashboard-page-3821482';
const montraPreview = 'https://ingotui.com/library-preview/montra/montra-dashboard-page-3821482';
const heroes = 'https://x.com/1Aakib/status/2129559480958611794';
const tulytix = 'https://x.com/uihashir/status/2129739462309724333';

function hero(number: number, height: number, title: string, alt: string, lesson: string): SaveEvidence {
  const ordinal = String(number).padStart(2, '0');
  const stem = `/thumbs/aakib-heroes/${ordinal}`;
  return {
    title: `${ordinal} · ${title}`,
    lesson,
    credit: `Aakib Khan · Image ${number} of 10`,
    source: `${heroes}/photo/${number}`,
    image: {
      src: `${stem}.webp`,
      srcset: `${stem}-480.webp 480w, ${stem}.webp 960w`,
      width: 960,
      height,
      alt,
    },
  };
}

export const SAVE_STUDIES: Save[] = [
  {
    slug: 'component/montra-dashboard',
    type: 'component',
    sub: 'Component · Montra · Ingot UI',
    title: 'Montra Dashboard',
    source: montra,
    thumb: '/thumbs/montra-dashboard/light-480.webp',
    why: 'Read the balances first, then see what moved them, then find the transaction.',
    topics: ['components', 'layout', 'color'],
    sections: [
      {
        key: 'notice',
        title: 'What to notice',
        html: `<p class="lead">Montra gives three levels of detail: four headline numbers, two explanations of where the money moved, and a transaction list. The same structure appears in the light and dark previews.</p>`,
      },
      {
        key: 'review',
        title: 'Senior review',
        html: `<p><b>Keep the order, even if you change the look.</b> A finance dashboard should answer “what can I use?”, “what changed?”, and “which transaction explains it?” in that order. The KPI subtitles earn their space by naming a denominator, a calculation, or a time horizon.</p>
          <p><b>Question what the comparison means.</b> The percentage chips catch the eye, but the still doesn’t say which periods they compare. The chart has two series and the spending bar has five categories. Those distinctions must survive a grayscale view and a narrow screen.</p>
          <p><b>Make the date scope explicit.</b> Label each comparison, keep the active period beside Export, and repeat the numbers behind the visual encodings. If the job is checking one balance or recent payment, a short summary and a table beat two charts that don’t answer an additional question.</p>
          <p>Ingot describes its export as a drawing that needs semantic controls and behavior wired up. Its Figma comparison measures visual resemblance, not accessibility, responsive behavior, or financial correctness.</p>`,
      },
      {
        key: 'layout',
        title: 'Layout',
        html: `<ul class="great">
          <li><b>Sidebar and workspace bar</b><span>Frequent destinations sit apart from analytics, management, and settings. Search and account actions stay in the workspace bar.</span></li>
          <li><b>Overview header</b><span>The greeting, date controls, and Export Report sit together. Keep report scope in the same area as the action that uses it.</span></li>
          <li><b>Four KPIs</b><span>Available Funds adds active-account context; Monthly Expenses adds budget context; Net Cash Position names the calculation; Pending Receivables names a time horizon. Each big number needs its own explanation.</span></li>
          <li><b>Cash Position</b><span>January through December share one axis and pair inflow with outflow. Preserve the units and legend when the chart gets narrower.</span></li>
          <li><b>Spending Breakdown</b><span>The total gives scale, the stacked bar makes the shares scannable, and the category list gives exact percentages.</span></li>
          <li><b>Recent Financial Activity</b><span>The dated table keeps descriptions, categories, signed amounts, statuses, and actions together. Keep both the sign and the status text when color is unavailable.</span></li>
        </ul>`,
        evidence: [
          {
            title: 'Light · Separate structure from data',
            lesson: 'Pale dividers group navigation and cards without competing with the values. Reserve strong color for data and status, then verify small labels on the surfaces where they sit.',
            credit: 'Montra design system · Ingot UI light preview',
            source: montraPreview,
            image: { src: '/thumbs/montra-dashboard/light.webp', width: 1200, height: 915, alt: 'Light Montra dashboard with left navigation, four KPI cards, paired cash-flow bars, a spending breakdown, and recent transactions.' },
          },
          {
            title: 'Dark · Retest the same jobs',
            lesson: 'The hierarchy survives the theme change. Recheck chart marks, borders, and subdued labels against their actual dark surfaces instead of inverting the light values.',
            credit: 'Montra design system · Ingot UI dark preview',
            source: `${montraPreview}.dark`,
            image: { src: '/thumbs/montra-dashboard/dark.webp', width: 1200, height: 915, alt: 'The same Montra dashboard in dark mode, with light KPI values and colored chart bars and status labels.' },
          },
        ],
      },
      {
        key: 'try',
        title: 'Try it in your work',
        html: `<ol class="take">
          <li><div><b>Define the money before the layout</b><p>Name the currency, date range, comparison period, and source of each KPI. Confirm which numbers actually change when readers filter or export.</p></div></li>
          <li><div><b>Build a usable dashboard without charts first</b><p>Use landmarks, real navigation and date/export controls, labeled KPI values, and a table with headers. Then add charts with numeric summaries and labels. Design loading, empty, and error states around the real data.</p></div></li>
          <li><div><b>Make someone reconcile a change</b><p>At wide and narrow widths, ask them to find what changed and locate a matching transaction without relying on color. Repeat with a keyboard and in both themes. If the date or sign is ambiguous, fix that before refining the card styling.</p></div></li>
        </ol>`,
      },
    ],
  },
  {
    slug: 'source/ten-hero-sections',
    type: 'source',
    sub: 'Source · Aakib Khan · X',
    title: '10 ways to design a hero',
    source: heroes,
    thumb: '/thumbs/aakib-heroes/04-480.webp',
    why: 'Give the promise, the product proof, and the artwork different jobs.',
    topics: ['layout', 'type', 'color'],
    sections: [
      {
        key: 'overview',
        title: 'Overview',
        html: `<p class="lead">Aakib Khan’s X post puts ten landing-page concepts side by side: “Every one looks different, because every product deserves its own voice.” The examples range from atmospheric illustrations to heroes built around a product screenshot. These are stills, not evidence of motion or conversion performance.</p>`,
      },
      {
        key: 'review',
        title: 'Senior review',
        html: `<p><b>Borrow the separation of jobs.</b> The richest heroes are easy to read because one element makes the promise and another supplies proof. In 04, the campaign dashboard makes a concrete promise believable. In 10, the landscape gives a broad services pitch a voice without covering the headline.</p>
          <p><b>Question whether the artwork proves anything.</b> The two agent compositions in 07 and 08 look different but share nearly the same pitch. A chip illustration can signal the category without explaining what the product does. A dashboard screenshot can fail the same way if it shrinks to unreadable texture.</p>
          <p><b>Change the evidence before changing the color.</b> For a tool, show one legible moment where the user gets a result. For a service, a strong image and a specific next step may carry more than a mock UI. Keep the art only when it makes the page more recognizable without making the offer harder to find.</p>`,
      },
      {
        key: 'layout',
        title: 'Layout',
        html: `<p>All ten images, in the order of the post. Each shows a different way to arrange the promise, proof, and artwork.</p>`,
        evidence: [
          hero(1, 1321, 'Let the atmosphere end before the details', 'Forest and fog behind a centered white headline, fading into dark feature cards.', 'The forest earns the first impression; the quiet dark field earns the reading time. Keep small copy away from the brightest stretch of sky.'),
          hero(2, 720, 'Leave a quiet zone inside the art', 'A left-aligned pitch and metrics beside bright vertical orange light bands.', 'Place the light bands to the right of the actions and metrics. A quiet area composed into the image is more reliable than hoping a uniform overlay fixes every crop.'),
          hero(3, 1351, 'Use two levels of product proof', 'A left-aligned agents headline beside a technical illustration, then three dark product cards.', 'The diagram suggests how the system fits together. The product cards can prove individual tasks. Give the two visuals different jobs instead of repeating the headline.'),
          hero(4, 895, 'Make the product the dominant image', 'Condensed white text on a saturated blue field over a creator-campaign dashboard.', 'The blue field and display face set the tone, but the dashboard is the proof. Keep the part that explains campaigns large enough to read, rather than shrinking the entire app.'),
          hero(5, 1606, 'Show a result before explaining the system', 'A plain black headline above a landscape-framed interface and three workflow examples.', 'The first screenshot offers proof; the next section names specific workflows. Let a simple hero carry one promise without making its headline list every feature.'),
          hero(6, 1540, 'Give mood and proof separate rows', 'A centered serif headline above a monochrome graphic, logo row, and later app screenshot.', 'The abstract graphic closes the opening pitch; the later interface image demonstrates the work. Keep those roles separate when the product needs both character and explanation.'),
          hero(7, 1335, 'Use contrast to order the split', 'A dark, left-aligned agent hero with orange words, an illustrated stack, and a light section below.', 'The orange words draw the eye first; the single stack answers visually on the right. Keep the accent selective and let the theme change signal the move into detail.'),
          hero(8, 1616, 'Change the composition before changing the message', 'A centered agent headline and line-art diagram on light paper above a darker detail section.', 'Compared with 07, the centered composition gives the diagram its own wide row and delays denser detail. Compare both layouts at the same copy length before choosing.'),
          hero(9, 1027, 'Use the seam to frame proof', 'A laptop with a dashboard crosses from a burgundy hero into a pale compatibility row.', 'The laptop bridges the pitch and credibility row. On a phone, use a meaningful crop rather than preserving a device mockup whose dashboard text can no longer be read.'),
          hero(10, 683, 'Let the illustration frame the promise', 'A centered headline and call button on quiet paper inside a dotted mountain landscape.', 'The art keeps the page recognizable without occupying the text’s quiet space. Crop the mountains before moving the button onto a busy patch.'),
        ],
      },
      {
        key: 'try',
        title: 'Try it in your work',
        html: `<ol class="take">
          <li><div><b>Write one promise and one next action</b><p>Start with a reading order that works in plain text. Decide which word or result needs emphasis before choosing the type or palette.</p></div></li>
          <li><div><b>Pick one piece of proof</b><p>For interface-heavy products, crop to a real task and its result. If the job is positioning, try an illustration and put concrete proof in the next row.</p></div></li>
          <li><div><b>Compare two real compositions</b><p>Test quiet versus expressive art with the same copy. At 390px, check wrapping, text contrast on the actual crop, and whether someone can explain the product and find the primary action without reading the image.</p></div></li>
        </ol>`,
      },
    ],
  },
  {
    slug: 'source/tulytix-landing',
    type: 'source',
    sub: 'Source · Hashir · X',
    title: 'Tulytix landing page',
    source: tulytix,
    thumb: '/thumbs/tulytix-landing/1-480.webp',
    why: 'Let the landscape set the tone and give financial decisions a quieter surface.',
    topics: ['layout', 'color', 'surfaces'],
    sections: [
      {
        key: 'overview',
        title: 'Overview',
        html: `<p class="lead">Hashir shows Tulytix, a finance SaaS landing-page design, in four desktop stills. Hills and sky carry the identity from the hero to the footer. Between them, pale green panels and dark green actions tie the product examples to the same landscape.</p>
          <p>The stills show layout and color choices, not how the disclosures, forms, or mobile layout behave. Prices, metrics, and customer quotes are shown in the design, not independently verified.</p>`,
      },
      {
        key: 'review',
        title: 'Senior review',
        html: `<p><b>Borrow the rhythm, not the scenery.</b> The hero spends its visual budget on one uninterrupted landscape. The next section strips the scene away so the three numbers are easy to scan. Feature cards find the middle ground: the photo gives each card a family resemblance while a white inset isolates the little chart or diagram.</p>
          <p><b>Where a reader compares, give them a clean edge.</b> The raised Growth card is easy to spot, but it covers parts of the neighboring plans. The flowers also sit behind the price and feature list. Keep the middle plan prominent with a recommendation label and border, not by hiding another plan. Save the scenic treatment for a single recommendation when there really is no comparison to make.</p>
          <p><b>Make the proof answer the pitch.</b> The page promises clarity, yet the 99.99% card doesn't name what it measures and the first setup step repeats the active-teams message. Label the metric and its period; show what the user connects and what they can see immediately afterward. If there isn't enough verified evidence for a logo wall, metrics, and testimonials, one named case with a concrete result is stronger.</p>`,
      },
      {
        key: 'layout',
        title: 'Layout',
        html: `<p>The four images follow one page from the trial CTA to the footer. The Core Features heading repeats at the seam between the first two crops.</p>`,
        evidence: [
          {
            title: '01 · Promise, action, then numbers',
            lesson: 'The headline and trial action sit in the open sky. The logo strip stays inside the hero, while the three figures get their own pale cards below it. Keep the CTA prominent, but move the logos to a quieter strip if a narrower crop puts them against busy grass.',
            alt: 'A landscape hero with a trial button and logo row above three pale statistic cards marked $48B+, 12,000+, and 99.99%.',
          },
          {
            title: '02 · One frame, four feature stories',
            lesson: 'Analytics gets a bar chart, forecasting a signal diagram, automation a segmented gauge, and security a lock diagram. The scenes vary, but each card has the same art-to-caption boundary. The Live Preview then pairs one revenue chart with three disclosure labels; a real version should show which explanation the chart supports.',
            alt: 'Four illustrated feature cards for analytics, forecasting, workflows, and security, followed by a revenue chart next to three collapsed rows.',
          },
          {
            title: '03 · Steps, compatibility, and customer proof',
            lesson: 'Three numbered setup cards make the process look bounded. A hub-and-spoke graphic signals that integrations feed one workspace; a searchable list would do the job better for a buyer checking one bank. The visible testimonial cards put names and quotes together before the portraits take over.',
            alt: 'Three setup steps, a hub surrounded by eight integration marks, and the start of a testimonials grid with quotes and portraits.',
          },
          {
            title: '04 · Compare plans before asking again',
            lesson: 'Starter, Growth, and Enterprise give the buyer three price levels. Two FAQ rows follow before the trial CTA returns, then an email signup and link groups close the page. The blurred landscape reconnects the footer to the hero; keep the FAQ, plan details, and footer links readable even if the image is removed.',
            alt: 'Starter, Growth, and Enterprise cards above two closed FAQ rows, a trial call to action, newsletter signup, and footer links over a blurred landscape.',
          },
        ].map(({ title, lesson, alt }, index) => {
          const number = index + 1;
          const stem = `/thumbs/tulytix-landing/${number}`;
          return {
            title,
            lesson,
            credit: `Hashir · Image ${number} of 4`,
            source: `${tulytix}/photo/${number}`,
            image: { src: `${stem}.webp`, srcset: `${stem}-480.webp 480w, ${stem}.webp 960w`, width: 960, height: 1400, alt },
          };
        }),
      },
      {
        key: 'try',
        title: 'Try it in your work',
        html: `<ol class="take">
          <li><div><b>Build the sales argument without photography</b><p>Put one trial action after a specific promise. Follow it with a labeled metric, four concrete capabilities, setup steps, and then pricing. Reader-test where people look for a price or an integration before adding the scenery.</p></div></li>
          <li><div><b>Give the scene a boundary</b><p>Use a responsive image with a deliberate focal point for the hero. Put the chart, CTA label, and comparisons on stable surfaces. Highlight Growth with a name and outline; keep the prices and feature rows aligned, and stack complete cards on narrow screens.</p></div></li>
          <li><div><b>Implement the implied states</b><p>Use a native disclosure for independent FAQ answers. If the Live Preview rows change the product image, label the chosen state and keep the matching explanation readable. Tab through the trial actions, disclosures, and email form. At 390px and 200% zoom, see whether a reader can still compare two plans and find setup time without relying on color or a particular image crop.</p></div></li>
        </ol>`,
      },
    ],
  },
];
