// Yayında kapalı duran modlar. Kampüs hayatı derlenmiş sürümde kilitli, geliştirme sunucusunda (npm start) açık.
// Kilidi herkes için kaldırmak: HAYAT=true. Oyuncunun kaydına dokunulmaz, kilit kalkınca kaldığı yerden sürer
export const HAYAT=!!import.meta.env?.DEV;
