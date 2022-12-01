<template>
  <div>
    <div class="modal-bg"></div>
    <div class="modal">
      <div class="x-bar">
        <XIcon
          @click="emit('close')"
          class="x-icon"
          :size="20"
          color="#f93232"
        ></XIcon>
      </div>
      <div class="parking-form">
        <div class="property-title">
          <div class="title-top">Booking parking for</div>
          <div class="property-name">
            {{ props.property.name }}
          </div>
        </div>
        <div class="duration">
          <div class="input-label">Duration&ast;</div>
          <vSelect
            class="duration-select"
            label="duration"
            v-model="selectedPackage"
            :options="durationPackages"
            :clearable="false"
          ></vSelect>
        </div>
        <div class="text-field">
          <div class="input-label">Unit Number</div>
          <input
            type="text"
            v-model="unitNumber"
            class="input"
          />
        </div>
        <div class="text-field">
          <div class="input-label">Name&ast;</div>
          <input
            type="text"
            v-model="clientName"
            class="input"
          />
        </div>
        <div class="text-field">
          <div class="input-label">Phone / Mobile&ast;</div>
          <input
            type="number"
            v-model="phoneNumber"
            class="input"
          />
        </div>
        <div class="text-field">
          <div class="input-label">
            Email (for confirmation)&ast;
          </div>
          <input
            type="email"
            v-model="clientEmail"
            class="input"
          />
        </div>
        <div class="text-field">
          <div class="input-label">
            License Plate Number&ast;
          </div>
          <input
            type="text"
            v-model="licensePlate"
            class="input"
          />
        </div>
        <div class="text-field">
          <div class="input-label">
            Confirm License Plate Number&ast;
          </div>
          <input
            type="text"
            v-model="licensePlateConfirm"
            class="input"
          />
        </div>
        <div class="checkbox-field">
          <label class="checkbox-container">
            <input v-model="termsAgreed" type="checkbox" />
            <span class="checkmark"></span>
          </label>
          <div class="checkbox-text">
            I acknowledge all information above is accurate and
            I must park in designated guest parking. I am also
            aware I must register my vehicle prior to parking.
          </div>
        </div>
      </div>
      <div class="error-text" v-show="errText">
        {{ errText }}
      </div>
      <div class="confirm-row">
        <div class="subtotal">
          <div class="subtotal-text">
            <div class="subtotal-title">Subtotal</div>
            <div class="subtotal-value">
              {{
                subtotal.toLocaleString("en-US", {
                  style: "currency",
                  currency: "USD",
                })
              }}
            </div>
          </div>
        </div>
        <div class="confirm">
          <button
            v-if="showCheckoutButton"
            @click="proceedToCheckout"
            class="confirm-btn"
          >
            Check-Out
          </button>
          <Loader v-if="showLoader"></Loader>
          <ConfirmIcon
            style="margin-right: 25px"
            v-if="showConfirm"
            :size="45"
            color="#f93232"
          ></ConfirmIcon>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { submitBooking } from "../interfaces/BookingInterface";
import XIcon from "@/components/icons/XIcon.vue";
import vSelect from "vue-select";
import Loader from "@/components/Loader.vue";
import ConfirmIcon from "@/components/icons/ConfirmIcon.vue";
import { useCookies } from "vue3-cookies";
import "vue-select/dist/vue-select.css";

const props = defineProps({
  property: Object,
});
const emit = defineEmits(["close"]);

console.log(props.property);
const { cookies } = useCookies();

const durationPackages = computed(() => {
  let packages = props.property.parkingDurations;
  for (var i = 0; i < packages.length; i++) {
    packages[i].duration = `${
      packages[i].duration
    } - ${packages[i].price.toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
    })}`;
  }
  console.log(packages);
  return packages;
});
const selectedPackage = ref("Select parking duration");
const unitNumber = ref("");
const clientName = ref("");
const phoneNumber = ref("");
const clientEmail = ref("");
const licensePlate = ref("");
const licensePlateConfirm = ref("");
const termsAgreed = ref(false);
const errText = ref("");
const subtotal = computed(() => {
  if (selectedPackage.value.price == undefined) return 0;
  else return selectedPackage.value.price;
});

const showLoader = ref(false);
const showConfirm = ref(false);
const showCheckoutButton = ref(true);
async function proceedToCheckout() {
  if (validateInputs() != "valid") return;
  showCheckoutButton.value = false;
  showLoader.value = true;
  const bookingRes = await submitBooking({
    property: props.property._id,
    parkingDuration: selectedPackage.value,
    unitNumber: unitNumber.value,
    clientName: clientName.value,
    clientPhoneNumber: phoneNumber.value,
    clientEmail: clientEmail.value,
    licensePlate: licensePlate.value,
  });
  showLoader.value = false;
  showConfirm.value = true;
  cookies.set("expireTime", bookingRes.data.expiresAt);
  cookies.set("parkingLocation", bookingRes.data.location);
  setTimeout(() => emit("close"), 1200);
}
function validateInputs() {
  if (selectedPackage.value.price == undefined)
    return (errText.value = "Select duration package");
  if (clientName.value == "")
    return (errText.value = "Enter your name");
  if (phoneNumber.value == "")
    return (errText.value = "Enter a good phone number");
  if (clientEmail.value == "")
    return (errText.value = "Enter an email for confirmation");
  if (licensePlate.value == "")
    return (errText.value = "Enter your license plate number");
  if (
    licensePlateConfirm.value == "" ||
    licensePlate.value != licensePlateConfirm.value
  )
    return (errText.value =
      "Entered license plate numbers do not match");
  if (termsAgreed.value == false)
    return (errText.value = "Check box to agree");
  errText.value = "";
  return "valid";
}
</script>
<style scoped>
.modal-bg {
  position: fixed;
  width: 100vw;
  height: 100vh;
  top: 0px;
  left: 0px;
  background-color: gray;
  opacity: 0.4;
  z-index: 1;
}
.modal {
  display: table-cell;
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 2;
  background-color: white;
  padding: 15px;
  width: 85%;
}

.x-bar {
  display: flex;
  align-items: center;
}
.x-icon {
  margin-left: auto;
}
.property-title {
  margin-top: 0px;
}
.title-top {
  color: gray;
}
.property-name {
  color: #f93232;
  font-size: 25px;
  font-weight: bold;
}
.input-label {
  color: gray;
  margin-bottom: 5px;
}
.duration {
  margin-top: 15px;
}
.v-select:deep() .vs__dropdown-toggle {
  height: 40px;
  font-size: 20px !important;
}
.v-select:deep() .vs__search {
  margin-top: 10px;
}
.v-select:deep() .vs__search::placeholder {
  font-size: 20px;
  margin-top: 0px;
}
.text-field {
  margin-top: 15px;
}
.input {
  box-sizing: border-box;
  width: 100%;
  height: 40px;
  border-radius: 8px;
  border-width: 1px;
  border-color: rgb(60, 60, 60, 0.3);
  font-size: 20px;
  padding-left: 10px;
}
.checkbox-field {
  height: 30px;
  display: flex;
  margin-top: 10px;
  margin-bottom: 35px;
}
.checkbox-text {
  font-size: 12px;
}
/* The container */
.checkbox-container {
  display: block;
  position: relative;
  padding-left: 35px;
  margin-bottom: 12px;
  cursor: pointer;
  font-size: 22px;
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
  user-select: none;
}
/* Hide the browser's default checkbox */
.checkbox-container input {
  position: absolute;
  opacity: 0;
  cursor: pointer;
  height: 0;
  width: 0;
}
/* Create a custom checkbox */
.checkmark {
  position: absolute;
  top: 0;
  left: 0;
  height: 25px;
  width: 25px;
  background-color: rgb(252, 252, 252);
  border-style: solid;
  border-width: 2px;
  border-radius: 4px;
  border-color: #f93232;
}
/* On mouse-over, add a grey background color */
.checkbox-container:hover input ~ .checkmark {
  background-color: #ccc;
}
/* When the checkbox is checked, add a blue background */
.checkbox-container input:checked ~ .checkmark {
  background-color: #f93232;
}
/* Create the checkmark/indicator (hidden when not checked) */
.checkmark:after {
  content: "";
  position: absolute;
  display: none;
}
/* Show the checkmark when checked */
.checkbox-container input:checked ~ .checkmark:after {
  display: block;
}

/* Style the checkmark/indicator */
.checkbox-container .checkmark:after {
  left: 9px;
  top: 5px;
  width: 5px;
  height: 10px;
  border: solid white;
  border-width: 0 3px 3px 0;
  -webkit-transform: rotate(45deg);
  -ms-transform: rotate(45deg);
  transform: rotate(45deg);
}
.error-text {
  color: crimson;
}
.confirm-row {
  margin-top: 0px;
  display: flex;
  width: 100%;
}
.confirm {
  align-self: flex-end;
  margin-block: auto;
}
.confirm-btn {
  background-color: #f93232;
  color: white;
  border-radius: 10px;
  border-width: 0px;
  padding: 10px;
  font-weight: bold;
  font-size: 18px;
}
.subtotal {
  flex: 1;
}
.subtotal-text {
  width: fit-content;
}
.subtotal-title {
  font-size: 20px;
  text-align: center;
}
.subtotal-value {
  font-size: 30px;
  color: #f93232;
  font-weight: 600;
}
</style>
