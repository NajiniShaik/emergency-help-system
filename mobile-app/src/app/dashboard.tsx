import { Platform } from "react-native";
import { View, Text, Button } from "react-native";
import * as SecureStore from "expo-secure-store";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import axios from "axios";

interface SOS {
  id: number;
  message: string;
  location: string;
  status: string;
  created_at: string;
}

export default function Dashboard() {
  const router = useRouter();
  const [sosList, setSosList] = useState<SOS[]>([]);

  const triggerSOS = async () => {
    try {
      let token;
      if (Platform.OS === "web") {
        token = localStorage.getItem("access");
      } else {
        token = await SecureStore.getItemAsync("access");
      }
      
      const res = await axios.post("http://127.0.0.1:8000/api/sos/trigger/",
        {
          message: "Emergency alert triggered from mobile app",
          location: "UNKNOWN" // we will upgrade to GPS next step
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      console.log(res.data);
      alert("SOS SENT SUCCESSFULLY");

    } catch (err:any) {

      console.log(err.response?.data || err.message);
      alert("SOS FAILED");
  
    }
  };

  const fetchSOS = async () => {
    try {
      let token;
      
      if (Platform.OS === "web") {
        token = localStorage.getItem("access");
      } else {
        token = await SecureStore.getItemAsync("access");
      }
      
      const res = await axios.get(
        "http://127.0.0.1:8000/api/sos/trigger/",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      
      setSosList(res.data);
    } catch (err:any) {
      console.log(err.response?.data || err.message);
    }
  };

  const logout = async () => {
    if (Platform.OS === "web") {
      localStorage.removeItem("access");
      localStorage.removeItem("refresh");
      localStorage.removeItem("user");
    } else {
      await SecureStore.deleteItemAsync("access");
      await SecureStore.deleteItemAsync("refresh");
      await SecureStore.deleteItemAsync("user");
    }
    router.replace("/");
  };

  useEffect(() => {
    fetchSOS();
  }, []);

  return (
    <View style={{ padding: 20, marginTop: 100 }}>
      <Text>Mobile Dashboard</Text>

      <Button title="Trigger SOS" onPress={triggerSOS} />
      {sosList.map((item) => (
        <Text key={item.id}>
          {item.status} - {item.message}
        </Text>
      ))}
      <Button title="Logout" onPress={logout} />
    </View>
  )
}