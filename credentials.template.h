#ifndef CREDENTIALS_H
#define CREDENTIALS_H

// Wi-Fi設定
// このファイルを "credentials.h" にコピーして、実際のWi-Fi情報を入力してください
const char *WIFI_SSID = "your_wifi_ssid_here";
const char *WIFI_PASS = "your_wifi_password_here";

// Optional: static IPv4 addressing for networks whose DHCP server does not
// answer this device (the STA associates but never receives an IP).
// Leave all four undefined to use DHCP. Pick an address outside the
// router's DHCP pool to avoid collisions.
// #define WIFI_STATIC_IP "192.168.0.220"
// #define WIFI_STATIC_GW "192.168.0.1"
// #define WIFI_STATIC_SN "255.255.255.0"
// #define WIFI_STATIC_DNS "192.168.0.1"

#endif // CREDENTIALS_H
