import React, { useState } from "react";
import * as SecureStore from "expo-secure-store"; 
import { Platform } from "react-native";
import { useRouter } from "expo-router";
import { View, Text, TextInput, Button, Alert } from "react-native";
import axios from "axios";

export default function LoginScreen() {
  const [email, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();

  const handleLogin = async () => {
    try {
      const res = await axios.post("http://127.0.0.1:8000/api/users/login/",
        {
          email,
          password,
        }
      );
      
      const { access, refresh, user } = res.data;
      // store securely (mobile best practice)
      if (Platform.OS === "web") {
        localStorage.setItem("access", access);
        localStorage.setItem("refresh", refresh);
        localStorage.setItem("user", JSON.stringify(user));
      } 
      else {
        await SecureStore.setItemAsync("access", access);
        await SecureStore.setItemAsync("refresh", refresh);
        await SecureStore.setItemAsync("user", JSON.stringify(user));
      }
      alert("Login Success");

      // redirect to dashboard (next step we will create it)
      router.replace("/dashboard");
    } catch (err) {
      
      console.log(err.response?.data || err.message);
      alert("Login Failed");
    }
  };

  return (
    <View style={{ padding: 20, marginTop: 100 }}>
      <Text>Login</Text>

      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setUsername}
        style={{ borderWidth: 1, marginBottom: 10, padding: 8 }}
      />

      <TextInput
        placeholder="Password"
        value={password}
        secureTextEntry
        onChangeText={setPassword}
        style={{ borderWidth: 1, marginBottom: 10, padding: 8 }}
      />

      <Button title="Login" onPress={handleLogin} />
    </View>
  );
}