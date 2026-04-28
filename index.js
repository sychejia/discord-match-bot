const express = require("express");
const fs = require("fs");

const app = express();
app.use(express.json());

let users = {};
if (fs.existsSync("users.json")) {
  users = JSON.parse(fs.readFileSync("users.json"));
}

/* -----------------------------
   DISCORD INTERACTIONS ENDPOINT
------------------------------*/
app.post("/interactions", (req, res) => {
  const interaction = req.body;

  // Discord PING check
  if (interaction.type === 1) {
    return res.json({ type: 1 });
  }

  return res.json({
    type: 4,
    data: {
      content: "bot is online 💖"
    }
  });
});

/* -----------------------------
   SIMPLE TEST ROUTE
------------------------------*/
app.get("/", (req, res) => {
  res.send("match bot running 💖");
});

/* -----------------------------
   INTRO (SIMPLIFIED API STYLE)
   (you can connect this to a command later)
------------------------------*/
app.post("/intro", (req, res) => {
  const { userId, age, lookingFor, hobbies, personality, bio } = req.body;

  users[userId] = {
    age,
    lookingFor,
    hobbies,
    personality,
    bio,
    likes: users[userId]?.likes || []
  };

  fs.writeFileSync("users.json", JSON.stringify(users, null, 2));

  res.json({ message: "profile saved 💖" });
});

/* -----------------------------
   SWIPE SYSTEM
------------------------------*/
app.get("/swipe/:userId", (req, res) => {
  const user = users[req.params.userId];
  if (!user) return res.json({ error: "no profile" });

  let pool = Object.keys(users).filter(id => {
    if (id === req.params.userId) return false;

    let other = users[id];

    // age safety (±2 years)
    if (Math.abs(user.age - other.age) > 2) return false;

    return true;
  });

  if (pool.length === 0) {
    return res.json({ message: "no users available" });
  }

  let randomId = pool[Math.floor(Math.random() * pool.length)];
  let profile = users[randomId];

  res.json({
    userId: randomId,
    age: profile.age,
    bio: profile.bio,
    hobbies: profile.hobbies,
    personality: profile.personality
  });
});

/* -----------------------------
   LIKE SYSTEM
------------------------------*/
app.post("/like", (req, res) => {
  const { userId, targetId } = req.body;

  if (!users[userId] || !users[targetId]) {
    return res.json({ error: "invalid users" });
  }

  if (!users[userId].likes) users[userId].likes = [];

  users[userId].likes.push(targetId);

  let match = false;

  if (users[targetId].likes?.includes(userId)) {
    match = true;
  }

  fs.writeFileSync("users.json", JSON.stringify(users, null, 2));

  res.json({
    liked: true,
    match
  });
});

/* -----------------------------
   START SERVER
------------------------------*/
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("bot running on port", PORT);
});
