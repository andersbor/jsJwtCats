//authUrl = "http://localhost:5240/api/Auth/login";
authUrl = "https://anbo-restcatjwt.azurewebsites.net/api/Auth/login";
//catsUrl = "http://localhost:5240/api/Cats";
catsUrl = "https://anbo-restcatjwt.azurewebsites.net/api/Cats";

Vue.createApp({
    data() {
        return {
            auth: { username: "", password: "" },
            loggedIn: false,
            authMessage: null,
            jwtToken: null,
            role: null,
            cats: [],
            message: null,
            newCat: { name: "", weight: null }
        }
    },
    methods: {
        login() {
            axios.post(authUrl, this.auth)
                .then(response => {
                    this.jwtToken = response.data.token;
                    this.role = response.data.role;
                    this.loggedIn = true;
                    this.authMessage = "Authentication successful";
                    this.getCats(); // Fetch cats immediately after successful login
                }).catch(ex => {
                    this.authMessage = "Authentication failed - " + ex.message;
                });
        },
        logout() {
            this.jwtToken = null;
            this.role = null;
            this.loggedIn = false;
            this.auth = { username: "", password: "" };
            this.cats = [];
            this.message = null;
            this.authMessage = "Logged out successfully";
        },
        getCats() {
            axios.get(catsUrl, {
                headers: {
                    // TODO - move to interceptor 
                    // https://sandip-shrestha.medium.com/axios-interceptors-with-practical-examples-e3e957b3653f
                    //'Authorization': `Bearer ${this.jwtToken}`
                    'Authorization': 'Bearer ' + this.jwtToken
                }
            })
                .then(response => {
                    this.cats = response.data;
                    this.message = "Fetched cats successfully";
                })
                .catch(ex => {
                    this.message = "Failed to fetch cats - " + ex.message;
                    // TODO error message
                });

        },
        addCat() {
            axios.post(catsUrl, this.newCat, {
                headers: { // TODO - move to interceptor
                    'Authorization': 'Bearer ' + this.jwtToken
                }
            })
                .then(response => {
                    this.cats.push(response.data);
                    this.message = "Cat added successfully";
                    this.newCat = { name: "", weight: null }; // Reset the form
                })
                .catch(ex => {
                    this.message = "Failed to add cat - " + ex.message;
                });
        },
        deleteCat(catId) {
            axios.delete(`${catsUrl}/${catId}`, {
                headers: { // TODO - move to interceptor
                    'Authorization': 'Bearer ' + this.jwtToken
                }
            })
                .then(() => {
                    this.cats = this.cats.filter(cat => cat.id !== catId);
                    this.message = "Cat deleted successfully";
                })
                .catch(ex => {
                    this.message = "Failed to delete cat - " + ex.message;
                });
        }

    }
}).mount("#app")