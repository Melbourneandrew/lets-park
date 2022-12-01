<template>
  <div class="landing">
    <div class="header-row">
      <h1 class="title">Let's Park Here</h1>
      <div class="time-widget">
        <div class="time-widget-title">Time Remaining</div>
        <div class="time-widget-time">{{ timeRemaining }}</div>
        <div
          v-if="parkingLocation"
          class="time-widget-location"
        >
          <span style="font-weight: bold">Locaiton: </span
          ><span style="text-decoration: underline">{{
            parkingLocation
          }}</span>
        </div>
      </div>
    </div>
    <div class="location-search">
      <input
        v-model="searchbar"
        class="searchbar"
        placeholder="Search Locations"
      />
      <div
        v-for="(property, index) in properties"
        v-if="!showLoading"
      >
        <Property
          @click="
            () => {
              selectedProperty = property;
              showBookingModal = true;
            }
          "
          :property="property"
          :direction="index % 2 == 0 ? 'LEFT' : 'RIGHT'"
        />
      </div>
      <div v-else>
        <Loader style="max-width: 100px"></Loader>
      </div>
      <p v-if="!showLoading && properties.length == 0">
        Something went wrong. Try reloading
      </p>
      <button
        @click="fetchMoreProperties"
        v-if="
          !showLoading &&
          properties.length != 0 &&
          !showLoadingMore
        "
        class="load-more-btn"
      >
        Load more properties
      </button>
      <Loader v-if="showLoadingMore"></Loader>
      <!-- spacer for scrolling at the bottom of the list -->
      <div style="height: 150px"></div>
    </div>
    <BookingModal
      v-if="showBookingModal"
      @close="showBookingModal = false"
      :property="selectedProperty"
    ></BookingModal>
  </div>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { searchProperties } from "@/interfaces/PropertyInterface";
import Property from "@/components/Property.vue";
import Loader from "@/components/Loader.vue";
import BookingModal from "../components/BookingModal.vue";
import { useCookies } from "vue3-cookies";
const { cookies } = useCookies();

const timeRemaining = ref("00:00:00");
const expireTime = cookies.get("expireTime");
console.log(expireTime);
const zeroPad = (num, places) =>
  String(num).padStart(places, "0");
function countDown() {
  let now = new Date();
  let expire = new Date(expireTime);
  let diff = (expire.getTime() - now.getTime()) / 1000;
  let hours = Math.floor(diff / 60 / 60);
  let minutes = Math.floor((diff / 60) % 60);
  let seconds = Math.floor(diff % 60);
  timeRemaining.value = `${zeroPad(hours, 2)}:${zeroPad(
    minutes,
    2
  )}:${zeroPad(seconds, 2)}`;
  if (hours == 0 && seconds == 0 && minutes == 0) {
    timeRemaining.value = "00:00:00";
    return;
  }
  setTimeout(countDown, 1000);
}
if (expireTime != null) countDown();
const parkingLocation = ref("");
const cookieLocation = cookies.get("parkingLocation");
if (cookieLocation != null)
  parkingLocation.value = cookieLocation;
function updateTimeWidget() {
  countDown();
  const cookieLocation = cookies.get("parkingLocation");
  if (cookieLocation != null)
    parkingLocation.value = cookieLocation;
}
const properties = ref([]);
const showLoading = ref(false);
const searchbar = ref("");
const showBookingModal = ref(false);
const selectedProperty = ref({});
var timer;
watch(searchbar, () => {
  clearTimeout(timer);
  timer = setTimeout(async () => {
    await fetchProperties(searchbar.value);
  }, 1500);
});
async function fetchProperties(searchTerm) {
  showLoading.value = true;
  const propertiesRes = await searchProperties(searchTerm);
  showLoading.value = false;
  properties.value = propertiesRes.data.results;
}
let batches = 1;
const showLoadingMore = ref(false);
async function fetchMoreProperties() {
  batches += 1;
  showLoadingMore.value = true;
  const morePropertiesRes = await searchProperties(
    searchbar.value,
    batches
  );
  showLoadingMore.value = false;
  //concatinate arrays without new delceration
  properties.value.push.apply(
    properties.value,
    morePropertiesRes.data.results
  );
}

fetchProperties("");
</script>
<style scoped>
.landing {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  height: fit-content;
}
.header-row {
  display: flex;
  padding: 10px;
  width: 100%;
}
.title {
  width: fit-content;
  color: #f93232;
  font-weight: 800;
  font-size: 55px;
  padding-left: 15px;
  line-height: 110%;
  margin: 0;
}
.time-widget {
  border-radius: 10px;
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  margin-block: auto;
  padding: 8px;
  min-width: 200px;
}
.time-widget-title {
  font-size: 18px;
}
.time-widget-time {
  font-weight: 700;
  font-size: 42px;
}
.time-widget-location {
  text-align: center;
}
.location-search {
  width: 100%;
  height: fit-content;
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-top: 20px;
  background-color: #faf9f6;
}
.searchbar {
  width: 90%;
  height: 50px;
  background-color: #edeef1 !important;
  border: none;
  border-radius: 10px;
  font-size: 20px;
  /* background-image: url("/search.svg");
    background-repeat: no-repeat; */
  text-indent: 20px;
}
.searchbar:focus {
  outline-color: #f93232;
}
.load-more-btn {
  background-color: #f93232;
  color: white;
  border-radius: 10px;
  border-width: 0px;
  padding: 15px;
  font-weight: bold;
  font-size: 18px;
  margin-top: 25px;
}
</style>
