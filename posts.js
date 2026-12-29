// posts.js — blog post content.
// To add a new post, just add a new object to this array (order doesn't
// matter — posts are sorted by date, newest first, when rendered).
const posts = [
  {
    id: 'post-typescript',
    date: '2026-10-23',
    tags: ['typescript', 'learning'],
    title: 'wait hold on, typescript?',
    sig: 'Elle ♡',
    body: `
      <p>
        just heard about typescript and  I want to try it out. javascript with strong typing sounds like a good thing to me
        but I don't get to work in that and it's not likely that I'll be doing it anytime soon so  I might need to get started
        on a personal project or something
      </p>
      <p>
        been actually learning a lot of fun new things in my cloud programing class. I also want to practice more functional
        programing in my free time. It could be done in javascript but that's boring. Let's get weird with it, like <em>Haskel</em>
        or <em> Lisp </em>
      </p>
    `,
  },
  {
    id: 'post-salesforce',
    date: '2026-07-25',
    tags: ['salesforce', 'opinion'],
    title: 'why i think salesforce is actually fun ✦',
    sig: 'Elle ♡',
    body: `
      <p>
        okay hear me out — everyone get's a little eeked out when I mention that I've been working
        in salesforce. a proprietary platform that is finiky and hard to work with. it has lots of
        abandoned pieces. They do one update and suddenly this modal close button doesn't work
        anymore. and lets not talk about <em>Copado</em>
      </p>
      <p>
        but i can't help but like it. sure, that comes with it being my first internship and i haven't
        worked in easier languages yet. but the quirks have a charm to them and the information hunting
        has almost become a hobby
      </p>
      <p>
        it's a specialized skill and could be worth sticking with and making a career out of. especially if
        i get to work for this company long term. i love my mentors and the work we do. i feel blessed to get to
        work with a small team that is passionate about helping people
      </p>
    `,
  },
  {
    id: 'post-theater',
    date: '2026-07-10',
    tags: ['hobbies', 'movies', 'projects'],
    title: 'thinking over an idea',
    sig: 'Elle ♡',
    body: `
      <p>
        ok, so I need to have some projects to work on and build up my portfolio. one that has been
        coming to me is a theater website. there are too many small theaters in my city and it is
        hard to keep track of them all. <em>i don't want it to be my full time job to keep up with them.</em>
      </p>
      <p>
        this is an extension of a project that my husband and friends were going to make together, but
        it petered out. they were more than happy to just do the work of checking all the websites of
        their favorite theaters.
      </p>
      <p>
        so this is what I want: a webstie that pulls all the movies playing at the small theaters that i like.
        puts them all on one page so i can easily see what's playing. maybe in a calendar format. and then emails me
        a semi weekly recap of what's new
      </p>
      <p>
        now i just need to figure out how to do this
      </p>
    `,
  },
  {
    id: 'post-setup',
    date: '2026-07-01',
    tags: ['tools', 'setup'],
    title: 'setting up my dev environment 🌸',
    sig: 'Elle ♡',
    body: `
      <p>
        first entry! i spent way too long customizing my editor instead of writing actual code,
        which feels very on-brand. here's what my setup looks like now:
      </p>
      <ul class="post-list">
        <li><strong>editor:</strong> Zed - trying it out after being a lil frustrated with VS Code</li>
        <li><strong>terminal:</strong> fish - I love bash but I'm ready to join the 90s</li>
        <li><strong>browser:</strong> Zen — it's like Firefox but worse for web development, lol</li>
      </ul>
      <p>
          mostly just going to try and make this website cute and fun
          with a little bit of learning thrown in there ✦
      </p>
    `,
  },
];
