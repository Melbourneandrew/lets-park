<template>
  <div class="property left" v-if="props.direction == 'LEFT'">
    <div class="cover-photo">
      <div class="image-cropper" v-if="imageAvailable">
        <img
          :src="props.property.image"
          class="horizontal center"
        />
      </div>
      <div class="image-filler" v-else>
        <LocationIcon :size="50" color="#f93232" />
      </div>
    </div>
    <div class="property-body">
      <p class="property-name">{{ props.property.name }}</p>
      <p class="property-address">
        {{ props.property.address }}
      </p>
    </div>
  </div>
  <div class="property right" v-else>
    <div class="property-body right">
      <p class="property-name">{{ props.property.name }}</p>
      <p class="property-address">
        {{ props.property.address }}
      </p>
    </div>
    <div class="cover-photo right">
      <div class="image-cropper" v-if="imageAvailable">
        <img
          :src="props.property.image"
          class="horizontal center"
        />
      </div>
      <div class="image-filler" v-else>
        <LocationIcon :size="50" color="#f93232" />
      </div>
    </div>
  </div>
</template>

<script setup>
import LocationIcon from "./icons/LocationIcon.vue";
const props = defineProps({
  property: Object,
  direction: {
    type: String,
    default: "LEFT",
  },
});
// console.log(props.direction)
const imageAvailable = !(props.property.image == "");
</script>
<style scoped>
.property {
  background: white;
  width: 280px;
  height: 150px;
  box-shadow: rgba(0, 0, 0, 0.05) 0px 1px 1px;
  margin-block: 10px;
  border-radius: 20px;
  display: flex;
}
.property.left {
  margin-left: 40px;
  padding-right: 10px;
}
.property.right {
  margin-right: 40px;
  padding-right: 10px;
}
.cover-photo {
  position: relative;
  /* Width set only for property-body spacing */
  width: 70px;
  left: -40px;
  top: 20px;
}
.cover-photo.right {
  left: 20px;
  top: 20px;
}
.property-body {
  height: fit-content;
  margin-block: auto;
}
.property-body.right {
  margin-left: 10px;
}
.property-name {
  color: #f93232;
  font-weight: bold;
  font-size: 20px;
  margin-bottom: 5px;
  margin-top: 0px;
}
.property-address {
  margin-top: 0px;
  color: #a2a2a2;
  font-size: 15px;
}

.image-filler {
  width: 94px;
  height: 94px;
  position: relative;
  overflow: hidden;
  background-color: #f2f2f2;
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 20%/20%;
  border-color: #f93232;
  border-style: solid;
  border-width: 3px;
}
</style>
