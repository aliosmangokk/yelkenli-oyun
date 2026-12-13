import * as THREE from 'three';

// Eski (r128) renk düzenini r187'de birebir korur: renkler ve dokular dönüştürülmeden olduğu gibi kullanılır.
// Bu dosya her giriş dosyasında İLK import olmalı; aksi hâlde önceden oluşan THREE.Color değerleri doğrusala çevrilir ve sahne kararır.
THREE.ColorManagement.enabled = false;
