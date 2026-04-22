import express from "express";
import RSSParser from "rss-parser";
import cors from "cors";
import mongoose from "mongoose";
import PersonneModel from "./models/personne.js";
import FavoriteModel from "./models/favorite.js";

process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";


const parser = new RSSParser();
let app = express();
app.use(cors());
app.use(express.json())

mongoose.connect("mongodb://127.0.0.1:27017/client");

app.post("/register", (req, res) => {
    PersonneModel.create(req.body)
    .then(personne =>res.json(personne))
    .catch(err =>res.json(err))
})

app.post("/login", (req, res) => {
    const {email, password} = req.body;
    PersonneModel.findOne({email: email}).
    then(user =>{
        if(user){
            if(user.password === password){
                res.json("Success")
            } else {
                res.json("the password is incorrect")
            }
        } else {
            res.json("No record existed")
        }
    })
})


app.get("/home", async (req, res) => {
  
  const feedURL = req.query.url || "http://feeds.bbci.co.uk/news/rss.xml";

  try {
    const feed = await parser.parseURL(feedURL);

    const articles = feed.items.map(item => {

      const imageFromContent = item.content?.match(/<img.*?src="(.*?)"/)?.[1];

      const image =
        item.enclosure?.url ||
        item["media:content"]?.[0]?.url ||
        item["media:thumbnail"]?.[0]?.url ||
        imageFromContent ||
        null;

      return {
        title: item.title,
        link: item.link,
        pubDate: item.pubDate,
        image: image
      };
    });

    res.json(articles);

  } catch (error) {
    res.status(500).json({ error: "Impossible de charger ce flux RSS" });
  }

});

app.post("/favorites", async (req, res) => {
  try {
    const favorite = await FavoriteModel.create(req.body);
    res.json(favorite);
  } catch (err) {
    res.status(500).json(err);
  }
});

app.get("/favorites/:user", async (req, res) => {
  try {
    const data = await FavoriteModel.find({
      user: req.params.user
    });
    res.json(data);
  } catch (err) {
    res.status(500).json(err);
  }
});

app.delete("/favorites/:id", async (req, res) => {
  try {
    await FavoriteModel.findByIdAndDelete(req.params.id);
    res.json("Deleted");
  } catch (err) {
    res.status(500).json(err);
  }
});

app.listen(4000, () => {
  console.log("app is listening at http://localhost:4000");
});
