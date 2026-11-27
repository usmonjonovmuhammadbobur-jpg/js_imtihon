const BASE_URL = "https://feedback-api-ylr4.onrender.com";

export const getData = async (endpoint) => {
    try {
        const res = await fetch(`${BASE_URL}/${endpoint}`);

        if (!res.ok) {
            console.log(`Server xatoligi: ${res.status}`);
        }
        return await res.json();
    } catch (error) {
        console.error(error.message);
        return null;
    }
};

export const postData = async (endpoint, data = {}) => {
    try {
        const res = await fetch(`${BASE_URL}/${endpoint}`, {
            method: "POST",
            body: JSON.stringify(data),
            headers: {
                "Content-type": "application/json; charset=UTF-8",
            },
        });
        if (!res.ok) {
            console.log(`Server xatoligi: ${res.status}`);
        }
        return await res.json();
    } catch (error) {
        throw new Error(error.message);
    }
};

export const patchData = async (endpoint, id, data) => {
    try {
        const res = await fetch(`${BASE_URL}/${endpoint}/${id}`, {
            method: "PATCH",
            body: JSON.stringify(data),
            headers: {
                "Content-type": "application/json; charset=UTF-8",
            },
        });
        if (!res.ok) {
            console.log(`Server xatoligi: ${res.status}`);
        }
        return await res.json();
    } catch (error) {
        console.error(error.message);
        return null;
    }
};

export const deleteData = async (endpoint, id) => {
    try {
        const res = await fetch(`${BASE_URL}/${endpoint}/${id}`, {
            method: "DELETE",
        });
        if (!res.ok) {
            console.log(`Server xatoligi: ${res.status}`);
        }
        return true;
    } catch (error) {
        console.error(error.message);
        return null;
    }
};
