"use strict";

const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const Recipe = mongoose.model("recipe");

router.get("/", async (req, res) => {
    const recipes = await Recipe.find({});
    res.render("recipes", {recipes: recipes});
});

router.get("/add", (req, res) => {
    res.render("addrecipe");
});

router.post("/add", async (req, res) => {
    const recipe = new Recipe({
        name: req.body.name,
        ingredients: req.body.ingredients.split("\n").map(item => item.trim()).filter(item => item !== ""),
        instructions: req.body.instructions,
        time: Number(req.body.time),
        servings: Number(req.body.servings),
        category: req.body.category
    });

    await recipe.save();
    res.redirect("/recipes");
});

router.get("/search", async (req, res) => {
    const query = req.query.query;
    const url = `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(query)}`;
    const response = await fetch(url);
    const data = await response.json();
    res.render("search", {
        meals: data.meals || [],
        query: query
    });
});

router.get("/:id", async (req, res) => {
    const recipe = await Recipe.findById(req.params.id);
    res.render("recipeinfo", {recipe: recipe});
});

router.post("/:id/delete", async (req, res) => {
    await Recipe.findByIdAndDelete(req.params.id);
    res.redirect("/recipes");
});

router.post("/save", async (req, res) => {
    const url = `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${encodeURIComponent(req.body.mealid)}`;
    const response = await fetch(url);
    const data = await response.json();

    const meal = data.meals[0];
    const ingredients = [];
    for (let i = 1; i <= 20; i++) {
        const name = (meal[`strIngredient${i}`] || "").trim();
        const measure = (meal[`strMeasure${i}`] || "").trim();
        if (name) {
            ingredients.push(`${measure} ${name}`.trim());
        }
    }

    await Recipe.create({
        name: meal.strMeal,
        ingredients: ingredients,
        instructions: meal.strInstructions,
        category: meal.strCategory
    });
    res.redirect("/recipes");
});

module.exports = router;