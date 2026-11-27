import {
    deleteData,
    getData,
    patchData,
    postData,
} from "./api.js";

let feedbacks = [];
const list = document.querySelector(".list");
const count = document.querySelector(".list-head__count");
const feedbackTemplate = document.querySelector("#feedback-template");
const replyTemplate = document.querySelector("#reply-template");
const feedbackForm = document.querySelector(".feedback-form");
const modal = document.querySelector("#modal");
const openModalButton = document.querySelector("#open-modal");
const modalTitle = document.querySelector(".feedback-form__title");
const modalText = document.querySelector(".feedback-form__text");
const submitButton = document.querySelector("#feedback-button");


let editingId = null;

const openModal = (feedback = null) => {
    const elements = feedbackForm.elements;
    editingId = feedback ? feedback.id : null;

    if (feedback) {
        modalTitle.textContent = "Fikrni tahrirlash";
        modalText.textContent = "O'zgartirishlarni kiriting va saqlang.";
        submitButton.textContent = "Saqlash";
        elements["feedback-username"].value = feedback.username;
        elements["feedback-body"].value = feedback.body;
    } else {
        modalTitle.textContent = "Yangi fikr qoldirish";
        modalText.textContent = "Fikringiz biz uchun muhim — bemalol yozing.";
        submitButton.textContent = "Yuborish";
        feedbackForm.reset();
    }

    modal.classList.add("modal--open");
    document.body.style.overflow = "hidden";
    elements["feedback-username"].focus();
};

const closeModal = () => {
    modal.classList.remove("modal--open");
    document.body.style.overflow = "";
    editingId = null;
};

openModalButton.addEventListener("click", () => openModal());

modal.addEventListener("click", (evt) => {
    if (evt.target.closest("[data-close]")) closeModal();
});

document.addEventListener("keydown", (evt) => {
    if (evt.key === "Escape") closeModal();
});

const likedFeedbacks = JSON.parse(localStorage.getItem("likedFeedbacks")) || [];
const likedReplies = JSON.parse(localStorage.getItem("likedReplies")) || [];

const saveLikes = () => {
    localStorage.setItem("likedFeedbacks", JSON.stringify(likedFeedbacks));
    localStorage.setItem("likedReplies", JSON.stringify(likedReplies));
};

const toggleInArray = (array, value) => {
    const index = array.indexOf(value);
    if (index === -1) {
        array.push(value);
        return true;
    }
    array.splice(index, 1);
    return false;
};

const createReplyItem = (feedbackId, reply) => {
    const { repliesId, username, time, body, isliked } = reply;
    const templateItem = replyTemplate.content.cloneNode(true);


    templateItem.querySelector(".avatar").textContent = username[0].toUpperCase();
    templateItem.querySelector(".reply__user").textContent = `@${username}`;
    templateItem.querySelector(".reply__time").textContent = time;
    templateItem.querySelector(".reply__body").textContent = body;

    const likeButton = templateItem.querySelector(".reply__like");
    likeButton.querySelector(".like-btn__count").textContent = isliked || 0;
    likeButton.classList.toggle("like-btn--active", likedReplies.includes(`${feedbackId}:${repliesId}`));
    likeButton.dataset.id = feedbackId;
    likeButton.dataset.replyId = repliesId;

    const deleteButton = templateItem.querySelector(".reply__delete");
    deleteButton.dataset.id = feedbackId;
    deleteButton.dataset.replyId = repliesId;

    return templateItem;
};

const showFeedbacks = (feedbacks) => {
    list.innerHTML = ``;
    count.textContent = feedbacks.length;

    if (!feedbacks.length) {
        list.innerHTML = `<li class="empty">Hozircha fikrlar yo'q 😢</li>`;
        return;
    }

    feedbacks.forEach((feedback) => {
        const { id, username, body, time, isliked, replies = [] } = feedback;
        const templateItem = feedbackTemplate.content.cloneNode(true);

        templateItem.querySelector(".avatar").textContent = username[0].toUpperCase();
        templateItem.querySelector(".item__user").textContent = `@${username}`;
        templateItem.querySelector(".item__time").textContent = time;
        templateItem.querySelector(".item__body").textContent = body;

        const likeButton = templateItem.querySelector(".item__like");
        likeButton.querySelector(".like-btn__count").textContent = isliked || 0;
        likeButton.classList.toggle("like-btn--active", likedFeedbacks.includes(id));
        likeButton.dataset.id = id;

        templateItem.querySelector(".item__edit").dataset.id = id;
        templateItem.querySelector(".item__delete").dataset.id = id;
        templateItem.querySelector(".reply-form").dataset.id = id;

        const repliesList = templateItem.querySelector(".replies");
        replies.forEach((reply) => repliesList.append(createReplyItem(id, reply)));

        list.append(templateItem);
    });
};

const renderFeedbacks = async function () {
    list.innerHTML = `<li class="list__loader"><span class="loader"></span></li>`;
    feedbacks = (await getData("feedbacks")) || [];
    showFeedbacks(feedbacks);
};

const findFeedback = (id) => feedbacks.find((element) => element.id == id);

list.addEventListener("click", async (evt) => {
    const button = evt.target.closest("button");
    if (!button) return;

    const { id, replyId } = button.dataset;
    const feedback = findFeedback(id);

    if (button.matches(".item__like")) {
        const isLiked = toggleInArray(likedFeedbacks, feedback.id);
        feedback.isliked = Math.max(0, (feedback.isliked || 0) + (isLiked ? 1 : -1));
        saveLikes();
        showFeedbacks(feedbacks);
        await patchData("feedbacks", id, { isliked: feedback.isliked });
    }
    if (button.matches(".item__edit")) {
        openModal(feedback);
    }

    if (button.matches(".item__delete")) {
        button.disabled = true;
        await deleteData("feedbacks", id);
        const findedIndexElement = feedbacks.findIndex((element) => element.id == id);
        feedbacks.splice(findedIndexElement, 1);
        showFeedbacks(feedbacks);
    }

    if (button.matches(".reply__like")) {
        const reply = feedback.replies.find((element) => element.repliesId == replyId);
        const isLiked = toggleInArray(likedReplies, `${id}:${replyId}`);
        reply.isliked = Math.max(0, (reply.isliked || 0) + (isLiked ? 1 : -1));
        saveLikes();
        showFeedbacks(feedbacks);
        await patchData(`feedbacks/${id}/replies`, replyId, { isliked: reply.isliked });
    }
    if (button.matches(".reply__delete")) {
        button.disabled = true;
        await deleteData(`feedbacks/${id}/replies`, replyId);
        const findedIndexElement = feedback.replies.findIndex((element) => element.repliesId == replyId);
        feedback.replies.splice(findedIndexElement, 1);
        showFeedbacks(feedbacks);
    }
});

list.addEventListener("submit", async (evt) => {
    if (!evt.target.matches(".reply-form")) return;
    evt.preventDefault();

    const replyForm = evt.target;
    const { id } = replyForm.dataset;
    const elements = replyForm.elements;
    const username = elements.username.value.trim();
    const body = elements.body.value.trim();
    const button = replyForm.querySelector(".reply-form__submit");

    if (username && body) {
        button.textContent = "...";
        button.disabled = true;
        await postData(`feedbacks/${id}/replies`, { username, body });
        feedbacks = (await getData("feedbacks")) || feedbacks;
        showFeedbacks(feedbacks);
    }
});

feedbackForm.addEventListener("submit", async (evt) => {
    evt.preventDefault();
    const elements = evt.target.elements;
    const username = elements["feedback-username"].value.trim();
    const body = elements["feedback-body"].value.trim();
    const button = elements["feedback-button"];

    if (username && body) {
        button.disabled = true;

        if (editingId !== null) {
            button.textContent = "Saqlanmoqda...";
            await patchData("feedbacks", editingId, { username, body });
            const feedback = findFeedback(editingId);
            feedback.username = username;
            feedback.body = body;
        } else {
            button.textContent = "Yuborilmoqda...";
            const newFeedback = await postData("feedbacks", { username, body });
            feedbacks.unshift({ replies: [], isliked: 0, ...newFeedback });
        }

        showFeedbacks(feedbacks);
        button.disabled = false;
        feedbackForm.reset();
        closeModal();
    }
});

await renderFeedbacks();
