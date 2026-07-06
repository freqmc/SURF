import { createBrowserRouter } from "react-router";
import Root from "./layout/Root";
import AuthScreen from "./screens/AuthScreen";
import MainScreen from "./screens/MainScreen";
import ClassDetailsScreen from "./screens/ClassDetailsScreen";
import BookingScreen from "./screens/BookingScreen";
import ConfirmationScreen from "./screens/ConfirmationScreen";
import MyBookingsScreen from "./screens/MyBookingsScreen";
import BookingDetailsScreen from "./screens/BookingDetailsScreen";
import RatingScreen from "./screens/RatingScreen";
import ProfileScreen from "./screens/ProfileScreen";
import EditProfileScreen from "./screens/EditProfileScreen";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      { index: true, Component: MainScreen },
      { path: "auth", Component: AuthScreen },
      { path: "class/:id", Component: ClassDetailsScreen },
      { path: "class/:id/book", Component: BookingScreen },
      { path: "booking/confirmation", Component: ConfirmationScreen },
      { path: "bookings", Component: MyBookingsScreen },
      { path: "bookings/:id", Component: BookingDetailsScreen },
      { path: "bookings/:id/rate", Component: RatingScreen },
      { path: "profile", Component: ProfileScreen },
      { path: "profile/edit", Component: EditProfileScreen },
    ],
  },
]);
