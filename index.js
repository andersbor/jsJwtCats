//authUrl = "http://localhost:5240/api/Auth/login";
const authUrl = "https://anbo-restcatjwt.azurewebsites.net/api/Auth/login";
//catsUrl = "http://localhost:5240/api/Cats";
const catsUrl = "https://anbo-restcatjwt.azurewebsites.net/api/Cats";

const tokenName = "userInfo";

Vue.createApp({
    data() {
        console.log("data function called");
        return {
            auth: { username: "", password: "" },
            userInfo: null,
            authMessage: null,
            cats: [],
            message: null,
            newCat: { name: "", weight: null }
        }
    },
    created() {
        userInfoStr = localStorage.getItem(tokenName);
        if (userInfoStr != null) {
            this.userInfo = JSON.parse(userInfoStr);
            this.getCats(); // Fetch cats immediately if user is already logged in
        }
    },
    methods: {
        login() {
            axios.post(authUrl, this.auth)
                .then(response => {
                    this.userInfo = {
                        username: this.auth.username,
                        role: response.data.role,
                        token: response.data.token
                    };
                    localStorage.setItem(tokenName, JSON.stringify(this.userInfo)); this.authMessage = "Authentication successful";
                    this.getCats(); // Fetch cats immediately after successful login
                }).catch(ex => {
                    this.authMessage = "Authentication failed - " + ex.message;
                });
        },
        logout() {
            localStorage.removeItem(tokenName); // Remove token from localStorage
            this.userInfo = null; // Clear userInfo in Vue app
            this.auth = { username: "", password: "" };
            this.cats = [];
            this.message = null;
            this.authMessage = "Logged out successfully";
        },
        getCats() {
            axios.get(catsUrl, {
                headers: {
                    // TODO - move to axios interceptor 
                    // https://sandip-shrestha.medium.com/axios-interceptors-with-practical-examples-e3e957b3653f
                    //'Authorization': `Bearer ${this.jwtToken}`
                    'Authorization': 'Bearer ' + this.userInfo.token
                }
            })
                .then(response => {
                    this.cats = response.data;
                    this.message = "Fetched cats successfully";
                })
                .catch(ex => {
                    this.message = "Failed to fetch cats - " + ex.message;
                    console.log(this.message);
                });

        },
        addCat() {
            // TODO - validation
            axios.post(catsUrl, this.newCat, {
                headers: { // TODO - move to interceptor
                    'Authorization': 'Bearer ' + this.userInfo.token
                }
            })
                .then(response => {
                    this.cats.push(response.data);
                    this.message = "Cat added successfully";
                    this.newCat = { name: "", weight: null }; // Reset the form
                })
                .catch(ex => {
                    this.message = "Failed to add cat - " + ex.message;
                    console.log(this.message);
                });
        },
        deleteCat(catId) {
            // TODO validation
            axios.delete(`${catsUrl}/${catId}`, {
                headers: { // TODO - move to interceptor
                    'Authorization': 'Bearer ' + this.userInfo.token
                }
            })
                .then(() => {
                    this.cats = this.cats.filter(cat => cat.id !== catId);
                    this.message = "Cat deleted successfully";
                })
                .catch(ex => {
                    this.message = "Failed to delete cat - " + ex.message;
                    console.log(this.message);
                });
        }
    }
}).mount("#app")