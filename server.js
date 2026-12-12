
const express = require("express");
const fs = require("fs");

const app = express();

// Middleware
app.use(express.json());
app.use(express.static("public"));



// View bugs route
app.get("/bugs", (req, res) => {
    const data = fs.readFileSync("data/bugs.json", "utf8");
    const bugs = JSON.parse(data);

    res.json(bugs);
});

// About route
app.get("/about", (req, res) => {
    res.send("BugTrack Lite - Bug Tracking Management System");
});

// Create a new bug
app.post("/bugs", (req, res) => {
    const newBug = {
    id: Date.now(),
    ...req.body
};

    // Read existing bugs
    const data = fs.readFileSync("data/bugs.json", "utf8");

    // Convert JSON text into an array
    const bugs = JSON.parse(data);

    // Add the new bug
    bugs.push(newBug);

    // Save updated bugs into JSON file
    fs.writeFileSync("data/bugs.json", JSON.stringify(bugs, null, 2));

    res.json({
        message: "Bug saved successfully!",
        bug: newBug
    });
});

// Update an existing bug
app.put("/bugs/:id", (req, res) => {

    const bugId = Number(req.params.id);

    const data = fs.readFileSync("data/bugs.json", "utf8");

    const bugs = JSON.parse(data);

    const bug = bugs.find(b => b.id === bugId);

    if (!bug) {
        return res.status(404).json({
            message: "Bug not found"
        });
    }

    bug.status = req.body.status;

    fs.writeFileSync("data/bugs.json", JSON.stringify(bugs, null, 2));

    res.json({
        message: "Bug updated successfully!",
        bug: bug
    });

});

// Delete a bug
app.delete("/bugs/:id", (req, res) => {

    const bugId = Number(req.params.id);

    const data = fs.readFileSync("data/bugs.json", "utf8");

    const bugs = JSON.parse(data);

    const updatedBugs = bugs.filter(b => b.id !== bugId);

    if (bugs.length === updatedBugs.length) {
        return res.status(404).json({
            message: "Bug not found"
        });
    }

    fs.writeFileSync("data/bugs.json", JSON.stringify(updatedBugs, null, 2));

    res.json({
        message: "Bug deleted successfully!"
    });

});

// Start server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
