// User profile data
        let userProfile = {
            age: 25,
            gender: 'male',
            height: 170,
            weight: 70,
            goal: 'maintain',
            activity: 'moderate',
            dailyCalories: 2000
        };

        // Sample nutritional data (simulating API responses)
        
        const mealPlans = {
            lose: {
                breakfast: ['Oatmeal with berries', 'Greek yogurt with honey', 'Scrambled eggs with spinach'],
                lunch: ['Grilled chicken salad', 'Quinoa bowl with vegetables', 'Lentil soup with whole grain bread'],
                dinner: ['Baked salmon with broccoli', 'Stir-fried tofu with vegetables', 'Lean beef with sweet potato'],
                snack: ['Apple slices with almond butter', 'Mixed nuts (small portion)', 'Greek yogurt']
            },
            maintain: {
                breakfast: ['Whole grain toast with avocado', 'Smoothie bowl with fruits', 'Eggs benedict'],
                lunch: ['Chicken wrap with vegetables', 'Pasta salad with protein', 'Grilled fish with rice'],
                dinner: ['Steak with roasted vegetables', 'Chicken curry with rice', 'Pasta with meat sauce'],
                snack: ['Trail mix', 'Protein smoothie', 'Cheese and crackers']
            },
            gain: {
                breakfast: ['Protein pancakes with syrup', 'Bagel with cream cheese', 'Full breakfast with bacon'],
                lunch: ['Chicken burrito bowl', 'Burger with fries', 'Creamy pasta with chicken'],
                dinner: ['Ribeye steak with potatoes', 'Salmon with quinoa pilaf', 'Chicken parmesan with pasta'],
                snack: ['Protein bar', 'Peanut butter sandwich', 'Chocolate milk']
            }
        };

        // Calculate BMR and daily calories
        function calculateDailyCalories(profile) {
            let bmr;
            if (profile.gender === 'male') {
                bmr = 88.362 + (13.397 * profile.weight) + (4.799 * profile.height) - (5.677 * profile.age);
            } else {
                bmr = 447.593 + (9.247 * profile.weight) + (3.098 * profile.height) - (4.330 * profile.age);
            }

            const activityMultipliers = {
                sedentary: 1.2,
                light: 1.375,
                moderate: 1.55,
                very: 1.725,
                extra: 1.9
            };

            let calories = bmr * activityMultipliers[profile.activity];

            if (profile.goal === 'lose') calories -= 500;
            if (profile.goal === 'gain') calories += 500;

            return Math.round(calories);
        }

        // Update profile
        function updateProfile() {
            userProfile.age = parseInt(document.getElementById('age').value);
            userProfile.gender = document.getElementById('gender').value;
            userProfile.height = parseInt(document.getElementById('height').value);
            userProfile.weight = parseInt(document.getElementById('weight').value);
            userProfile.goal = document.getElementById('goal').value;
            userProfile.activity = document.getElementById('activity').value;
            
            userProfile.dailyCalories = calculateDailyCalories(userProfile);
            document.getElementById('calorieTarget').textContent = userProfile.dailyCalories;
            document.getElementById('dailyTarget').textContent = userProfile.dailyCalories;
            
            // Update progress bar
            const consumed = parseInt(document.getElementById('caloriesConsumed').textContent);
            const progress = (consumed / userProfile.dailyCalories) * 100;
            document.getElementById('calorieProgress').style.width = Math.min(progress, 100) + '%';
        }

        // Search for nutrition info
        // Nutritionix API credentials (replace with your own)
const APP_ID = "739b0244";
const API_KEY = "b628ec36c110ea022cfa63a88497d3b7";

async function searchNutrition() {
    const query = document.getElementById('foodSearch').value.toLowerCase().trim();
    const resultsDiv = document.getElementById('searchResults');
    const loadingDiv = document.getElementById('searchLoading');
    const cardsDiv = document.getElementById('nutritionCards');
    const warningsDiv = document.getElementById('healthWarnings');

    if (!query) return;

    // Show loading
    loadingDiv.classList.remove('hidden');
    resultsDiv.classList.add('hidden');

    try {
        // Fetch from Nutritionix API
        const response = await fetch("https://trackapi.nutritionix.com/v2/natural/nutrients", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-app-id": APP_ID,
                "x-app-key": API_KEY
            },
            body: JSON.stringify({ query })
        });

        const data = await response.json();
        loadingDiv.classList.add('hidden');

        if (data.foods && data.foods.length > 0) {
            const food = data.foods[0];
            const foodData = {
                name: food.food_name,
                calories: food.nf_calories,
                protein: food.nf_protein,
                carbs: food.nf_total_carbohydrate,
                fat: food.nf_total_fat,
                fiber: food.nf_dietary_fiber,
                sugar: food.nf_sugars,
                sodium: food.nf_sodium,
                vitamins: [] // Nutritionix doesn’t give full vitamin breakdown in free plan
            };

            displayNutritionResults(foodData);
            generateHealthWarnings(foodData);
            resultsDiv.classList.remove('hidden');
        } else {
            cardsDiv.innerHTML = `<p style="text-align: center; color: #718096; padding: 20px;">
                Food not found. Try another search.
            </p>`;
            resultsDiv.classList.remove('hidden');
        }
    } catch (err) {
        console.error(err);
        loadingDiv.classList.add('hidden');
        cardsDiv.innerHTML = `<p style="color:red; text-align:center; padding:20px;">Error fetching nutrition data</p>`;
        resultsDiv.classList.remove('hidden');
    }
}




        

        // Display nutrition results
        function displayNutritionResults(food) {
            const cardsDiv = document.getElementById('nutritionCards');
            const nutrients = [
                { icon: '🔥', value: food.calories, label: 'Calories', unit: 'kcal' },
                { icon: '💪', value: food.protein, label: 'Protein', unit: 'g' },
                { icon: '🌾', value: food.carbs, label: 'Carbs', unit: 'g' },
                { icon: '🥑', value: food.fat, label: 'Fat', unit: 'g' },
                { icon: '🌿', value: food.fiber, label: 'Fiber', unit: 'g' },
                { icon: '🍯', value: food.sugar, label: 'Sugar', unit: 'g' }
            ];

            cardsDiv.innerHTML = nutrients.map(nutrient => `
                <div class="nutrient-card">
                    <div class="nutrient-icon">${nutrient.icon}</div>
                    <div class="nutrient-value">${nutrient.value}${nutrient.unit}</div>
                    <div class="nutrient-label">${nutrient.label}</div>
                </div>
            `).join('');
        }

        // Generate health warnings
        function generateHealthWarnings(food) {
            const warningsDiv = document.getElementById('healthWarnings');
            const warnings = [];
            
            const calorieThreshold = userProfile.dailyCalories * 0.25; // 25% of daily calories
            
            if (food.calories > calorieThreshold) {
                warnings.push({
                    type: 'warning',
                    message: `⚠️ High Calorie Alert: This food contains ${food.calories} calories, which is over 25% of your daily target (${userProfile.dailyCalories} kcal).`
                });
            }
            
            if (food.sugar > 15) {
                warnings.push({
                    type: 'warning',
                    message: `🍯 High Sugar Warning: Contains ${food.sugar}g of sugar. Daily limit recommendation is 25g for women, 38g for men.`
                });
            }
            
            if (food.sodium > 400) {
                warnings.push({
                    type: 'warning',
                    message: `🧂 High Sodium Alert: Contains ${food.sodium}mg sodium. Daily limit should be under 2300mg.`
                });
            }
            
            if (food.protein > 20) {
                warnings.push({
                    type: 'success',
                    message: `💪 Excellent Protein Source: Contains ${food.protein}g protein, great for muscle building and maintenance!`
                });
            }
            
            if (food.fiber > 3) {
                warnings.push({
                    type: 'success',
                    message: `🌿 High Fiber Content: Contains ${food.fiber}g fiber, excellent for digestive health!`
                });
            }

            if (warnings.length === 0) {
                warnings.push({
                    type: 'success',
                    message: `✅ This food fits well within your daily nutritional goals!`
                });
            }

            warningsDiv.innerHTML = warnings.map(warning => `
                <div class="warning-card ${warning.type}">
                    ${warning.message}
                </div>
            `).join('');
        }

        // Generate meal plan
        function generateMealPlan() {
            const mealPlanDiv = document.getElementById('mealPlan');
            const plan = mealPlans[userProfile.goal];
            
            const meals = [
                { type: 'breakfast', icon: '🌅', name: 'Breakfast' },
                { type: 'lunch', icon: '☀️', name: 'Lunch' },
                { type: 'dinner', icon: '🌙', name: 'Dinner' },
                { type: 'snack', icon: '🍎', name: 'Snack' }
            ];

            mealPlanDiv.innerHTML = meals.map(meal => {
                const suggestions = plan[meal.type];
                const randomMeal = suggestions[Math.floor(Math.random() * suggestions.length)];
                return `
                    <div class="meal-card ${meal.type}">
                        <div class="meal-title">${meal.icon} ${meal.name}</div>
                        <p>${randomMeal}</p>
                        <small style="color: #718096; margin-top: 10px; display: block;">
                            Optimized for ${userProfile.goal === 'lose' ? 'weight loss' : userProfile.goal === 'gain' ? 'weight gain' : 'weight maintenance'}
                        </small>
                    </div>
                `;
            }).join('');
            
            mealPlanDiv.classList.remove('hidden');
        }

        // Event listeners
        document.getElementById('searchBtn').addEventListener('click', searchNutrition);
        document.getElementById('foodSearch').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') searchNutrition();
        });
        document.getElementById('updateProfile').addEventListener('click', updateProfile);
        document.getElementById('generateMealPlan').addEventListener('click', generateMealPlan);

        // Initialize
        updateProfile();

const YT_API_KEY = "AIzaSyCj30gKmg2G76EIhc4K7q6UePYKED0g0Fg"; // Replace with your key

const workoutQueries = {
    lose: "weight loss workout beginner 20 minutes",
    gain: "weight gain workout muscle building",
    maintain: "full body workout maintain fitness"
};

async function fetchWorkoutVideos() {
    const query = workoutQueries[userProfile.goal];
    const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(query)}&type=video&maxResults=10&key=${YT_API_KEY}`;

    const resultsDiv = document.getElementById("workoutResults");
    resultsDiv.innerHTML = "Loading workouts...";

    try {
        const res = await fetch(url);
        const data = await res.json();

        if (data.items && data.items.length > 0) {
            // Shuffle and pick 3 random videos
            const shuffled = data.items.sort(() => 0.5 - Math.random());
            const randomVideos = shuffled.slice(0, 3);

            resultsDiv.innerHTML = randomVideos.map(video => `
                <div class="workout-card">
                    <iframe src="https://www.youtube.com/embed/${video.id.videoId}" 
                        frameborder="0" allowfullscreen></iframe>
                    <p><strong>${video.snippet.title}</strong></p>
                </div>
            `).join('');
            resultsDiv.classList.remove("hidden");
        } else {
            resultsDiv.innerHTML = "<p>No workout videos found.</p>";
        }
    } catch (err) {
        console.error(err);
        resultsDiv.innerHTML = "<p style='color:red;'>Error fetching workout videos.</p>";
    }
}


// Update profile function with workout refresh
function updateProfile() {
    userProfile.age = parseInt(document.getElementById('age').value);
    userProfile.gender = document.getElementById('gender').value;
    userProfile.height = parseInt(document.getElementById('height').value);
    userProfile.weight = parseInt(document.getElementById('weight').value);
    userProfile.goal = document.getElementById('goal').value;
    userProfile.activity = document.getElementById('activity').value;
    
    userProfile.dailyCalories = calculateDailyCalories(userProfile);
    document.getElementById('calorieTarget').textContent = userProfile.dailyCalories;
    document.getElementById('dailyTarget').textContent = userProfile.dailyCalories;
    
    // Update progress bar
    const consumed = parseInt(document.getElementById('caloriesConsumed').textContent);
    const progress = (consumed / userProfile.dailyCalories) * 100;
    document.getElementById('calorieProgress').style.width = Math.min(progress, 100) + '%';

    // 🔄 Fetch new workout videos automatically
    fetchWorkoutVideos();
}
