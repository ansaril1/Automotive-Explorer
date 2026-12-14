
// Get the HTML elements we need
const vehicleForm = document.querySelector("#vehicle-form");
const vinInput = document.querySelector("#vin-input");
const vehicleResults = document.querySelector("#vehicle-results");
const searchMessage = document.querySelector("#search-message");

// Listen for the vehicle search form submission
vehicleForm.addEventListener("submit", async function(event) {
    // Prevent the page from refreshing
    event.preventDefault();

    // Get the VIN entered by the user
    const vin = vinInput.value.trim().toUpperCase();
    // Validate the VIN before making an API request
    const vinPattern = /^[A-HJ-NPR-Z0-9]{17}$/;

    if (!vinPattern.test(vin)) {
        searchMessage.textContent =
            "Please enter a valid 17-character VIN. The letters I, O, and Q are not allowed.";
        return;
    }
    // Display a loading message
    searchMessage.textContent = "Searching for vehicle information...";
    const searchButton = vehicleForm.querySelector("button");

    searchButton.disabled = true;
    searchButton.textContent = "Searching...";
    vehicleResults.innerHTML = "";

    // Create the API URL
    const apiURL = `https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/${encodeURIComponent(vin)}?format=json`;

    try {
        // Request vehicle information from the API
        const response = await fetch(apiURL);

        // Check whether the request was successful
        if (!response.ok) {
            throw new Error("Unable to retrieve vehicle information.");
        }

        // Convert the response into JSON
        const data = await response.json();

        // Get the first decoded vehicle from the API response
        const vehicle = data.Results[0];

        // Check whether the API returned useful vehicle information
        if (!vehicle || (!vehicle.Make && !vehicle.Model)) {
            throw new Error("No vehicle information was found.");
        }

        // Display the vehicle information
        displayVehicleInfo(vehicle);

        searchMessage.textContent = "Vehicle information retrieved successfully!";

    } catch (error) {
        // Display an error if something goes wrong
        searchMessage.textContent = "Something went wrong. Please try again.";
        console.error("API Error:", error);
        searchButton.disabled = false;
        searchButton.textContent = "Search Vehicle";
    }
});
// Display vehicle information on the webpage
function displayVehicleInfo(vehicle) {

    // Choose which vehicle specifications to display
    const specifications = [
        ["VIN", vehicle.VIN],
        ["Year", vehicle.ModelYear],
        ["Make", vehicle.Make],
        ["Model", vehicle.Model],
        ["Manufacturer", vehicle.Manufacturer],
        ["Vehicle Type", vehicle.VehicleType],
        ["Body Class", vehicle.BodyClass],
        ["Engine", vehicle.EngineCylinders ? vehicle.EngineCylinders + " Cylinders" : ""],
        ["Engine Size", vehicle.DisplacementL ? vehicle.DisplacementL + " L" : ""],
        ["Engine Model", vehicle.EngineModel],
        ["Fuel Type", vehicle.FuelTypePrimary],
        ["Drive Type", vehicle.DriveType],
        ["Transmission", vehicle.TransmissionStyle],
        ["Plant Country", vehicle.PlantCountry],
        ["Plant State", vehicle.PlantState],
        ["Plant City", vehicle.PlantCity]
    ];

    // Clear the previous results
    vehicleResults.innerHTML = "";

    // Create a card for each available specification
    specifications.forEach(function(specification) {

        const label = specification[0];
        const value = specification[1];

        // Skip specifications without available information
        if (!value) {
            return;
        }

        // Create the specification card
        const card = document.createElement("article");
        card.classList.add("vehicle-detail");

        const heading = document.createElement("h3");
        heading.textContent = label;

        const paragraph = document.createElement("p");
        paragraph.textContent = value;

        // Add the information to the card
        card.appendChild(heading);
        card.appendChild(paragraph);

        // Add the card to the results section
        vehicleResults.appendChild(card);
    });
}