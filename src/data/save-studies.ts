import type { Save, SaveEvidence } from './saves';

const montra = 'https://ingotui.com/components/montra-dashboard-page-3821482';
const montraPreview = 'https://ingotui.com/library-preview/montra/montra-dashboard-page-3821482';
const heroes = 'https://x.com/1Aakib/status/2129559480958611794';
const tulytix = 'https://x.com/uihashir/status/2129739462309724333';
const serifs = 'https://x.com/hussain_mu20778/status/2129815383666511986';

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
    slug: 'source/component-gallery',
    type: 'source',
    sub: 'Source · Iain Bean',
    title: 'The Component Gallery',
    source: 'https://component.gallery/',
    thumb: '/thumbs/component-gallery.webp',
    why: 'Compare how different design systems solve the same component problem before building your own.',
    topics: ['components'],
    sections: [
      { key: 'what', title: 'What it’s for', html: `<p class="lead">Iain Bean’s directory groups 2,671 examples from 95 published design systems into 60 components. Each component page lists the other names a pattern goes by, links to the original examples, and tags whether each one includes code, usage guidance, accessibility notes, or known accessibility issues.</p>` },
      { key: 'when', title: 'When I use it', html: `<p>Open it when you know the job the component needs to do but haven’t settled its behavior. Search for the component before picking a library. Skip the directory when your own design system already covers the need.</p>` },
      { key: 'finds', title: 'Best finds', html: `<p>The <a class="ul" href="https://component.gallery/components/accordion/">Accordion page</a> groups names like “Collapse” and “Disclosure” alongside “Accordion,” and its own notes point to further reading such as Dave Rupert’s <a class="ul" href="https://daverupert.com/2019/12/why-details-is-not-an-accordion/">“Why &lt;details&gt; is Not an Accordion”</a>. Filter by “Accessibility issues” to see which entries the gallery has flagged. Then follow its links to <a class="ul" href="https://design-system.service.gov.uk/components/accordion/">GOV.UK’s usage guidance</a> and <a class="ul" href="https://www.carbondesignsystem.com/building-blocks/core/components/accordion/guidelines">Carbon’s guidelines</a> before trying the motion in Taste’s <a class="ul" href="/component/animated-accordion/">Animated accordion</a>.</p>` },
      { key: 'review', title: 'Senior review', html: `<p>The shared index makes it easy to find the same pattern under different names. Its tags help you choose which examples to open first, but an accessibility tag doesn’t tell you how a particular example handles focus. For one optional note, try a single disclosure. If everyone needs to read the information, leave it visible.</p>` },
      { key: 'try', title: 'Try it in your work', html: `<p>Find two accordion examples tagged with usage guidance. Check the original docs and try each with Tab and Enter. Note what happens to focus when you close a panel. Adapt the behavior your content needs, then verify that a keyboard user can open, close, and move past the finished component.</p>` },
    ],
  },
  {
    slug: 'source/design-system-checklist',
    type: 'source',
    sub: 'Source · Arda Karacizmeli and Dmitry Belyaev',
    title: 'Design System Checklist',
    source: 'https://www.designsystemchecklist.com/',
    thumb: '/thumbs/design-system-checklist.webp',
    why: 'Turn a design system gap into a check you can run on a real screen.',
    topics: ['components'],
    sections: [
      { key: 'what', title: 'What it’s for', html: `<p class="lead">Arda Karacizmeli and Dmitry Belyaev’s open-source checklist for planning, building, and maintaining a design system. It separates design language, foundations, core components, and maintenance so a review can start where the team is stuck. Category pages end with a pitch for Reshaped, a paid design system the site says was built using this checklist.</p>` },
      { key: 'when', title: 'When I use it', html: `<p>Open it before a system review or when drafting the acceptance criteria for a new component. Start with one category and one shipped screen. If you’re fixing a known bug, go straight to that component’s docs and test the failing case.</p>` },
      { key: 'finds', title: 'Best finds', html: `<p><a class="ul" href="https://www.designsystemchecklist.com/category/foundations">Foundations</a> asks whether common actions have reserved icons and whether icons sit in bounding boxes that match the grid, so they line up with the text beside them. <a class="ul" href="https://www.designsystemchecklist.com/category/maintenance">Maintenance</a> gives the work after the initial build its own list, so it doesn’t get buried among components.</p>` },
      { key: 'review', title: 'Senior review', html: `<p>The separate maintenance list makes upkeep easy to find before it becomes an emergency. Treat the completion counter as a record of what you’ve reviewed. It gives equal weight to very different gaps and can’t show whether a checked rule holds in production. For a small system, three checks tied to real failures beat a target to finish the list.</p>` },
      { key: 'try', title: 'Try it in your work', html: `<p>Find the iconography check for reserved icons. Verify how the same action appears in two shipped screens and compare it with your own icon guidance. Where the screens disagree, write one rule, fix the next affected screen, and check that a reader can still identify the action from its label without the icon.</p>` },
    ],
  },
  {
    slug: 'source/mobbin',
    type: 'source',
    sub: 'Source · Mobbin Explore',
    title: 'Mobbin',
    source: 'https://mobbin.com/explore',
    thumb: '/thumbs/mobbin.webp',
    why: 'Study the screens before and after a decision, not just the screen where it happens.',
    topics: ['layout'],
    sections: [
      { key: 'what', title: 'What it’s for', html: `<p class="lead">Mobbin Explore collects screenshots from shipped mobile apps, web apps, and websites. Public pages show individual screens grouped by screen type and UI element, plus a preview of each flow category. The free plan covers a limited set of apps and no flows; full flows need Pro, which costs $10 a month billed yearly.</p>` },
      { key: 'when', title: 'When I use it', html: `<p>Start with the platform and the task someone needs to finish. Compare single screens when you need to see how products present the same choice; that works on the free plan. Open flows when the order of screens matters and you have Pro. Skip the library if your question is whether users can finish your own flow; test that flow with your users.</p>` },
      { key: 'finds', title: 'Best finds', html: `<p>The public <a class="ul" href="https://mobbin.com/explore/mobile/ui-elements/date-picker">Date Picker page</a> puts delivery windows, ride times, and date ranges from apps like Shipt, Lyft, and Airbnb side by side, so you can compare how much each picker asks for at once. With Pro, <a class="ul" href="https://mobbin.com/explore/mobile/flows/scheduling">Scheduling flows</a> show the screens before and after that choice.</p>` },
      { key: 'review', title: 'Senior review', html: `<p>Browsing by task makes the comparison more useful than collecting screens that look alike. A screenshot only proves what the capture shows. It can’t establish how the flow handles a failed request, whether a screen reader announces the result, or whether the app still works the same way. Verify anything you plan to rely on in the current product.</p>` },
      { key: 'try', title: 'Try it in your work', html: `<p>Find one scheduling reference: a full flow with Pro, or a single time picker from the Date Picker page on the free plan. Write down what the user already knows when the picker opens and what tells them the choice was saved. Where the screenshot can’t show the second part, check it in the live app. Adapt the ordering to your own constraints, then test what happens when a slot disappears before confirmation.</p>` },
    ],
  },
  {
    slug: 'source/serif-specimens',
    type: 'source',
    sub: 'Source · Muddasir · X',
    title: '10 serif specimens',
    source: serifs,
    thumb: '/thumbs/serif-specimens/06-480.webp',
    why: 'Shortlist a face from the specimen; choose it with your own copy at its smallest intended size.',
    topics: ['type'],
    sections: [
      {
        key: 'overview',
        title: 'Overview',
        html: `<p class="lead">Muddasir’s “Some of my favorite serif fonts” collects ten square specimens. Each face spells its own name in white on a different blurred color field. The post shows a display impression, not a controlled comparison or a test of paragraph reading.</p>`,
      },
      {
        key: 'review',
        title: 'Senior review',
        html: `<p><b>Keep the shortlist, not the ranking.</b> The repeated frame makes the set easy to scan. Cormorant’s fine strokes and Fraunces’s heavier curves offer two noticeably different headline voices. But the words, apparent sizes, and backgrounds all change at once. Libre Baskerville’s long name fills more of the card than Zodiak’s short one; that says little about how the same headline would wrap.</p>
          <p><b>Practical hot take:</b> Pick the reading face first. Let a paragraph-sized candidate like Source Serif 4 or Merriweather set a baseline, then ask a second face to win one specific job, such as giving the lead headline a distinct voice. If it only wins on a gradient, or loses at the narrowest width, keep the single family. In a dense product UI, the existing sans may already do both jobs better.</p>
          <p><b>Watch the hairlines, counters, and line breaks.</b> A bright band behind white letters can steal the edge even when the rest of the card is dark. Compare first on plain paper at the same CSS size, then match apparent size by eye. If a family actually ships an optical-size axis, <a class="ul" href="https://developer.mozilla.org/en-US/docs/Web/CSS/font-optical-sizing">optical sizing</a> lets the font adjust its forms by size. It is not the same as making the display cut smaller, and a still cannot tell you which cut or axis value was used.</p>`,
      },
      {
        key: 'layout',
        title: 'Layout',
        html: `<p>All ten cards in post order. The centered name is the only type sample on each card. The notes name visible details and suggest what to try next; they do not infer font settings, language coverage, or a license from the image.</p>`,
        evidence: [
          {
            title: 'Sentient',
            alt: 'Sentient in white over slate blue and rust, with a curved capital S and short lowercase serifs.',
            lesson: 'The S leads a short run of upright strokes in “entient.” Try it on a two-line title with diagonals and descenders too; the even texture of this name is not a spacing test.',
          },
          {
            title: 'Merriweather',
            alt: 'Merriweather in white above an amber sweep, with a broad M and distinct lowercase counters.',
            lesson: 'The broad M and w make this a useful candidate for checking line length. Audition it in the smallest prose role you plan to use; check that the counters stay clear without making the text column too wide.',
          },
          {
            title: 'Cormorant',
            alt: 'Cormorant over an indigo and periwinkle field, with fine horizontal strokes and rounded lowercase forms.',
            lesson: 'The thin joins and small-looking lowercase get their character from the space around them. Start with a short display line on a flat field; at the narrow breakpoint, switch to a sturdier face if those strokes start disappearing.',
          },
          {
            title: 'Zodiak',
            alt: 'Zodiak over a violet arc, with the diagonal Z and k bracketing round lowercase forms.',
            lesson: 'The Z and k make strong ends around a compact word. Compare kerning on your own capitals and punctuation, especially pairs like To and Wa, before adopting the specimen’s apparent tightness.',
          },
          {
            title: 'Noto Serif',
            alt: 'Noto Serif in two white words on dark teal with a red arc behind them.',
            lesson: 'The two words show round lowercase next to a tall N and S, but only in Latin. If you are choosing Noto for multilingual work, check the script-specific fonts together on one line: watch relative size, baseline, and whether taller marks force extra leading.',
          },
          {
            title: 'Fraunces',
            alt: 'Fraunces in white against deep blue, with full rounded lowercase strokes and a bright violet sweep below.',
            lesson: 'The rounded shapes supply enough personality without copying the backdrop. In the variable family, compare the softness axis with weight and optical size held steady. See whether the softer cut still reads well beside a quiet byline.',
          },
          {
            title: 'Libre Baskerville',
            alt: 'Libre Baskerville stretches across a dark field, crossing an orange and blue ribbon.',
            lesson: 'This two-word label reaches across more of the square. Don’t squeeze your long headline to fit that silhouette: adjust the text measure or let it wrap, and check that the capital B does not dominate the line beside shorter words.',
          },
          {
            title: 'Source Serif 4',
            alt: 'Source Serif 4 in white across a yellow-to-blue band, with the numeral 4 at the end.',
            lesson: 'The numeral makes it the only card that shows a digit. Try captions and text with the smaller optical cuts, not a scaled-down headline. Test dates and prices with the full numeral set before drawing conclusions from the 4.',
          },
          {
            title: 'PT Serif',
            alt: 'PT Serif in white across a pale blue patch below a red stripe, with two adjacent capitals before Serif.',
            lesson: 'The opening initials make a denser block than the lowercase, while the pale patch weakens the edge of the white letters. Use real labels and abbreviations to test the capitals separately from your background contrast test.',
          },
          {
            title: 'Hedvig Letters',
            alt: 'Hedvig Letters in white over bands of pink, orange, and blue, with a descender in Hedvig and double t in Letters.',
            lesson: 'The g descender and tall tt are useful landmarks for setting leading. In a two-line title, check whether a descender on line one crowds the capitals on line two; loosen line-height before reducing the type size.',
          },
        ].map(({ title, lesson, alt }, index) => {
          const number = index + 1;
          const ordinal = String(number).padStart(2, '0');
          const stem = `/thumbs/serif-specimens/${ordinal}`;
          return {
            title: `${ordinal} · ${title}`,
            lesson,
            credit: `Muddasir · Image ${number} of 10`,
            source: `${serifs}/photo/${number}`,
            image: { src: `${stem}.webp`, srcset: `${stem}-480.webp 480w, ${stem}.webp 960w`, width: 960, height: 960, alt },
          };
        }),
      },
      {
        key: 'try',
        title: 'Try it in your work',
        html: `<ol class="take">
          <li><div><b>Make an audition, not another mood board</b><p>Pick two families and your current font as a control. Use the same two-line headline, paragraph, byline, date, and accented or mixed-script copy. Start with the same sizes, weights, and plain background. Then tune apparent size and leading for each role before comparing again.</p></div></li>
          <li><div><b>Verify the cuts, then wire the winner</b><p>Get the fonts and check web licensing, supported scripts, real italic, and available axes with the publisher. Compare the documented axes in <a class="ul" href="https://github.com/undercasetype/Fraunces">Fraunces</a> and the optical sizes in <a class="ul" href="https://github.com/adobe-fonts/source-serif">Source Serif</a> if you shortlist them. Use real text, load only the licensed WOFF2 files for the roles you chose, and set a readable fallback. If the font provides optical sizing, start with <code>font-optical-sizing: auto</code>.</p></div></li>
          <li><div><b>Try to disqualify it</b><p>At 1440px and 390px, try the longest real headline and smallest reading role at normal and 200% zoom. Block the font request once to catch awkward fallback wraps or clipped text. If you use a color field, compare the lightest patch under each line against the foreground. If the extra face still cannot beat the simpler pairing, drop it.</p></div></li>
        </ol>`,
      },
    ],
  },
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
  {
    slug: 'source/affectui',
    type: 'source',
    sub: 'Source · affectUI · React',
    title: 'affectUI',
    source: 'https://www.affectui.com/',
    thumb: '/thumbs/affectui.webp',
    why: 'Choose a different view for background work, tool output, and changes you can undo.',
    topics: ['components', 'micro'],
    sections: [
      {
        key: 'what', title: 'What it’s for',
        html: `<p class="lead">A React component registry with examples for agent tasks, tool calls, approvals, and undo. Every preview and doc is open; 75 items are free and open source, and a one-time Pro license ($249 for one person) unlocks the rest. Tool Call Card is free under MIT; Agent Inbox is Pro.</p>`,
      },
      {
        key: 'when', title: 'When I use it',
        html: `<p>Open it when people need to follow work that continues outside the chat. Skip the workflow views when the person only needs a short answer and a source.</p>`,
      },
      {
        key: 'finds', title: 'Best finds',
        html: `<ul>
          <li>Every component page states when to use it, when not to, its keyboard behavior, and its accessibility notes. Read those before the demo; they say where each pattern stops working.</li>
          <li><a class="ul" href="https://www.affectui.com/components/agent-inbox">Agent Inbox ↗</a> (Pro) keeps waiting, failed, and completed tasks in one place, with details behind each row.</li>
          <li><a class="ul" href="https://www.affectui.com/components/approval-card">Approval Card ↗</a> leads with a risk badge and a preview of the action before Approve and Deny.</li>
          <li><a class="ul" href="https://www.affectui.com/components/tool-call-card">Tool Call Card ↗</a> leads with a summary and keeps arguments and results behind a disclosure.</li>
          <li><a class="ul" href="/component/agent-ledger/">Agent Ledger</a> is the existing Taste study on previewing the consequences of undo.</li>
        </ul>`,
      },
      {
        key: 'review', title: 'Senior review',
        html: `<p><b>Give the decision more space than the trace.</b> The inbox lets people scan for work that needs them without parsing a stream of calls. An expanded row shows the agent’s last steps above Approve, not what approving will change, and affectUI’s own docs point single approvals to Approval Card instead. When approving does something hard to undo, use the card’s shape: risk and preview first, then the buttons. Tool Call Card copies arguments and results in one click, so decide what to redact before you show payloads to people outside the team.</p>`,
      },
      {
        key: 'try', title: 'Try it in your work',
        html: `<p>Find one view for a real waiting task. Open the original example and see what stays visible before expansion. Adapt it with one rejected action and one failed action; check that a keyboard user can find the consequence and the next step in both states.</p>`,
      },
    ],
  },
  {
    slug: 'source/motion-examples',
    type: 'source',
    sub: 'Source · Matt Perry · Motion',
    title: 'Motion examples',
    source: 'https://motion.dev/examples',
    thumb: '/thumbs/motion-examples.webp',
    why: 'Follow the selected tab or moved item through a layout change.',
    topics: ['motion', 'micro'],
    sections: [
      {
        key: 'what', title: 'What it’s for',
        html: `<p class="lead">Matt Perry’s Motion catalog lists 555 runnable patterns for React, JavaScript, and Vue, grouped by interaction. Most are Motion+ examples, a one-time purchase; free pages such as Tab select show their full source.</p>`,
      },
      {
        key: 'when', title: 'When I use it',
        html: `<p>Look here when movement should show where a selection or an item went. For a simple pressed state, try the existing CSS transition before adding a runtime.</p>`,
      },
      {
        key: 'finds', title: 'Best finds',
        html: `<ul>
          <li><a class="ul" href="https://motion.dev/examples/js-tab-select">Tab select ↗</a> uses one layout identity for the indicator as selection moves between buttons, over 0.3s with a cubic-bezier(0.4, 0, 0.2, 1) ease.</li>
          <li><a class="ul" href="https://motion.dev/examples/react-reorder-grid">Multidimensional reorder ↗</a> lets you drag photo tiles around a four-column grid while the others spring out of the way; the dragged tile grows, tilts, and casts a shadow.</li>
        </ul>`,
      },
      {
        key: 'review', title: 'Senior review',
        html: `<p><b>Keep the state readable without the movement.</b> A shared indicator tracks a jump across several tabs. The sample marks selection with a class only; your tabs also need a programmatic selected state and arrow-key navigation. The grid’s lifted tile makes it obvious what you are holding and where it will land, but dragging is the only way to move one, and the tiles can’t take focus. Give keyboard and screen-reader users a move action that does the same reorder.</p>`,
      },
      {
        key: 'try', title: 'Try it in your work',
        html: `<p>Find the public tab example and read how it moves the indicator. Adapt it to two tabs with unequal label lengths. Switch quickly, then switch with reduced motion on: the selected panel and keyboard focus should make sense in both cases.</p>`,
      },
    ],
  },
  {
    slug: 'source/anime-js',
    type: 'source',
    sub: 'Source · Julian Garnier · JavaScript',
    title: 'Anime.js',
    source: 'https://animejs.com/',
    thumb: '/thumbs/anime-js.webp',
    why: 'Change the timing of a sequence without editing a chain of delays.',
    topics: ['motion', 'layout'],
    sections: [
      {
        key: 'what', title: 'What it’s for',
        html: `<p class="lead">The Anime.js demos and docs show how to coordinate timelines, staggers, and layout changes in JavaScript.</p>`,
      },
      {
        key: 'when', title: 'When I use it',
        html: `<p>Use it to study a sequence with two or more parts that need to stay in sync. Skip the timeline when one CSS transition can communicate the whole change.</p>`,
      },
      {
        key: 'finds', title: 'Best finds',
        html: `<ul>
          <li><a class="ul" href="https://animejs.com/documentation/timeline/time-position">Time position ↗</a> compares absolute offsets, relative offsets, and named labels for placing steps.</li>
          <li><a class="ul" href="https://animejs.com/documentation/layout/usage/css-display-property-animation">CSS display animation ↗</a> shows the same items moving between flex and grid, including a separate exit when items are hidden.</li>
        </ul>`,
      },
      {
        key: 'review', title: 'Senior review',
        html: `<p><b>Name the moment you want to keep in sync.</b> A timeline label lets you change the opening without hunting for every delay. The layout demo’s stagger makes the exit easy to study; in a frequently toggled view it can keep the old state on screen too long. Try moving the whole group together first.</p>`,
      },
      {
        key: 'try', title: 'Try it in your work',
        html: `<p>Find a layout example and identify the class change that triggers it. Adapt that change to a grid/list toggle. Flip it twice before the first transition settles, then turn off movement. The same items should reach the right layout every time.</p>`,
      },
    ],
  },
  {
    slug: 'source/konva-demos',
    type: 'source',
    sub: 'Source · Konva · Canvas',
    title: 'Konva demos',
    source: 'https://konvajs.org/docs/sandbox.html',
    thumb: '/thumbs/konva-demos.webp',
    why: 'Show where an object will align while the person is still dragging it.',
    topics: ['layout', 'micro'],
    sections: [
      {
        key: 'what', title: 'What it’s for',
        html: `<p class="lead">Runnable canvas examples for editors and diagrams from Konva, the canvas library Anton Lavrenov maintains, with code alongside the preview.</p>`,
      },
      {
        key: 'when', title: 'When I use it',
        html: `<p>Open it for an editor whose objects have free positions, resize handles, or alignment guides. For reorderable rows or static illustrations, keep the normal document layout.</p>`,
      },
      {
        key: 'finds', title: 'Best finds',
        html: `<ul>
          <li><a class="ul" href="https://konvajs.org/docs/sandbox/Objects_Snapping.html">Snapping and alignment guides ↗</a> shows guides when a shape snaps to the stage or another shape. Every edge and center of every shape is a target, and a shape snaps once it is closer than 5px.</li>
          <li><a class="ul" href="https://konvajs.org/docs/sandbox/Limited_Drag_And_Resize.html">Limited drag and resize ↗</a> keeps a two-shape selection inside the visible stage while you drag, resize, or rotate it.</li>
        </ul>`,
      },
      {
        key: 'review', title: 'Senior review',
        html: `<p><b>Draw the guide for the actual snap target.</b> A guide explains why an item jumped and where it will land. Too many active targets make fine placement hard. Start with the stage and the closest object, allow a way to bypass snapping, and expose position controls outside the canvas for keyboard users.</p>`,
      },
      {
        key: 'try', title: 'Try it in your work',
        html: `<p>Find an alignment demo and drag diagonally past another object. Verify when the guide appears and when it clears. Adapt it to two cards at different zoom levels; moving just inside and outside the snap threshold should feel consistent on screen.</p>`,
      },
    ],
  },
];
