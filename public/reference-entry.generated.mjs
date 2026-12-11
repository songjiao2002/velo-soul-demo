import {appFetch as liveFetch,getDeviceMedia as liveDeviceMedia} from './app-network.mjs';
import {generateRideDiary as liveDiary,DIARY_GENERATION_COPY as liveDiaryCopy} from './diary-generation.mjs';
import {rideDiary as liveRideDiary,usesBriefDiary,fragmentAfterword,DIARY_COPY as liveDiaryLabels} from './journey-diary.mjs';
import {CloudSpeechPlayer as LiveSpeech} from './cloud-speech.mjs';
import {setMediaTempo as liveSetMediaTempo} from './speech-tempo.mjs';
import {HandsFreeConversation as LiveConversation} from './hands-free.mjs';
import {rideVoiceStatus,rideTextChatLabel,rideVoiceControlsMarkup,paintRideVoiceControls,showCameraReply,showCameraTranscript} from './ride-voice-controls.mjs';
import {MicrophoneInput as LiveMicrophone,createMicrophoneRecognition as liveRecognition} from './microphone-asr.mjs';
import {localEnglishEnabled,setLocalEnglishEnabled} from './local-english.mjs';
import {ConversationAudioSession as LiveAudioSession} from './audio-session.mjs';
import {DeviceCompanionMemory as LiveMemory} from './device-memory.mjs';
import {IdlePurr as LivePurr} from './idle-purr.mjs';
import {soulIntroduction as liveIntroduction,introductionClip as liveIntroClip} from './soul-intro.mjs';
import {replyLanguage as liveReplyLanguage,createSpeechLanguagePreferences} from './input-language.mjs';
import {parseSoulQR as liveParseQR} from './soul-core.mjs';
import {companionQuery,currentSoulQR} from './qr-links.mjs';
import {companionBrowserLinks as liveBrowserLinks} from './audio-browser.mjs';
import {createSoulChat as liveSoulChat} from './soul-chat.mjs';
import {outputLanguage as liveOutputLanguage} from './input-language.mjs';
import {placeFallback as livePlaceFallback} from './seoul-places.mjs';
import {weatherLine as liveWeatherLine,weatherGreeting as liveWeatherGreeting} from './weather-core.mjs';
import {memoryLine as liveBikeMemoryLine} from './bike-memory-core.mjs';
import {COMMUNICATION_LIMIT_COPY as liveLimitCopy,retryAfterLabel as liveRetryAfter} from './conversation-limits.mjs';
import {NearbyCompanion as LiveNearby} from './nearby-ui.mjs';
import {suggestionPoint as usableAreaFix} from './nearby-core.mjs';
import {captureVisionFrame as liveCameraFrame,questionCameraContext,createVisionProbe,SoulVisionObserver as LiveVisionObserver,VISION_COPY as liveVisionCopy} from './soul-vision.mjs';
import {rideIntent as liveRideIntent} from './ride-quick-replies.mjs';
import {KOREA_LANDMARKS as liveLandmarks,MAP_REGIONS as liveMapRegions,MAP_KINDS as liveMapKinds,MAP_ICONS as liveMapIcons,inMapRegion} from './korea-landmarks.mjs';
import {installResearchRecording} from './research-controls.mjs';
import {deleteResearchRecording} from './research-recorder.mjs';
(() => {
  var ir = Object.defineProperty;
  var yt = (i, e) => () => (i && (e = i(i = 0)), e);
  var wi = (i, e) => {
    for (var t in e) ir(i, t, { get: e[t], enumerable: true });
  };
  var vt, Dt, ur, pr, mr, ja, ge, fe, is, as, Da, Ol, fr, gr, yr, Ua, Fa, ql, ns, ss, za, _l, Te = yt(() => {
    (function(i) {
      i.Unimplemented = "UNIMPLEMENTED", i.Unavailable = "UNAVAILABLE";
    })(vt || (vt = {}));
    Dt = class extends Error {
      constructor(e, t, a) {
        super(e), this.message = e, this.code = t, this.data = a;
      }
    }, ur = (i) => {
      var e, t;
      return i?.androidBridge ? "android" : !((t = (e = i?.webkit) === null || e === void 0 ? void 0 : e.messageHandlers) === null || t === void 0) && t.bridge ? "ios" : "web";
    }, pr = (i) => {
      let e = i.CapacitorCustomPlatform || null, t = i.Capacitor || {}, a = t.Plugins = t.Plugins || {}, n = () => e !== null ? e.name : ur(i), s = () => n() !== "web", o = (d) => {
        let u = c.get(d);
        return !!(u?.platforms.has(n()) || r(d));
      }, r = (d) => {
        var u;
        return (u = t.PluginHeaders) === null || u === void 0 ? void 0 : u.find((f) => f.name === d);
      }, l = (d) => i.console.error(d), c = /* @__PURE__ */ new Map(), h = (d, u = {}) => {
        let f = c.get(d);
        if (f) return console.warn(`Capacitor plugin "${d}" already registered. Cannot register plugins twice.`), f.proxy;
        let m = n(), g = r(d), b, F = async () => (!b && m in u ? b = typeof u[m] == "function" ? b = await u[m]() : b = u[m] : e !== null && !b && "web" in u && (b = typeof u.web == "function" ? b = await u.web() : b = u.web), b), w = (I, x) => {
          var O, N;
          if (g) {
            let _ = g?.methods.find((X) => x === X.name);
            if (_) return _.rtype === "promise" ? (X) => t.nativePromise(d, x.toString(), X) : (X, U) => t.nativeCallback(d, x.toString(), X, U);
            if (I) return (O = I[x]) === null || O === void 0 ? void 0 : O.bind(I);
          } else {
            if (I) return (N = I[x]) === null || N === void 0 ? void 0 : N.bind(I);
            throw new Dt(`"${d}" plugin is not implemented on ${m}`, vt.Unimplemented);
          }
        }, C = (I) => {
          let x, O = (...N) => {
            let _ = F().then((X) => {
              let U = w(X, I);
              if (U) {
                let A = U(...N);
                return x = A?.remove, A;
              } else throw new Dt(`"${d}.${I}()" is not implemented on ${m}`, vt.Unimplemented);
            });
            return I === "addListener" && (_.remove = async () => x()), _;
          };
          return O.toString = () => `${I.toString()}() { [capacitor code] }`, Object.defineProperty(O, "name", { value: I, writable: false, configurable: false }), O;
        }, R = C("addListener"), z = C("removeListener"), re = (I, x) => {
          let O = R({ eventName: I }, x), N = async () => {
            let X = await O;
            z({ eventName: I, callbackId: X }, x);
          }, _ = new Promise((X) => O.then(() => X({ remove: N })));
          return _.remove = async () => {
            console.warn("Using addListener() without 'await' is deprecated."), await N();
          }, _;
        }, q = new Proxy({}, { get(I, x) {
          switch (x) {
            case "$$typeof":
              return;
            case "toJSON":
              return () => ({});
            case "addListener":
              return g ? re : R;
            case "removeListener":
              return z;
            default:
              return C(x);
          }
        } });
        return a[d] = q, c.set(d, { name: d, proxy: q, platforms: /* @__PURE__ */ new Set([...Object.keys(u), ...g ? [m] : []]) }), q;
      };
      return t.convertFileSrc || (t.convertFileSrc = (d) => d), t.getPlatform = n, t.handleError = l, t.isNativePlatform = s, t.isPluginAvailable = o, t.registerPlugin = h, t.Exception = Dt, t.DEBUG = !!t.DEBUG, t.isLoggingEnabled = !!t.isLoggingEnabled, t;
    }, mr = (i) => i.Capacitor = pr(i), ja = mr(typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {}), ge = ja.registerPlugin, fe = class {
      constructor() {
        this.listeners = {}, this.retainedEventArguments = {}, this.windowListeners = {};
      }
      addListener(e, t) {
        let a = false;
        this.listeners[e] || (this.listeners[e] = [], a = true), this.listeners[e].push(t);
        let s = this.windowListeners[e];
        s && !s.registered && this.addWindowListener(s), a && this.sendRetainedArgumentsForEvent(e);
        let o = async () => this.removeListener(e, t);
        return Promise.resolve({ remove: o });
      }
      async removeAllListeners() {
        this.listeners = {};
        for (let e in this.windowListeners) this.removeWindowListener(this.windowListeners[e]);
        this.windowListeners = {};
      }
      notifyListeners(e, t, a) {
        let n = this.listeners[e];
        if (!n) {
          if (a) {
            let s = this.retainedEventArguments[e];
            s || (s = []), s.push(t), this.retainedEventArguments[e] = s;
          }
          return;
        }
        n.forEach((s) => s(t));
      }
      hasListeners(e) {
        var t;
        return !!(!((t = this.listeners[e]) === null || t === void 0) && t.length);
      }
      registerWindowListener(e, t) {
        this.windowListeners[t] = { registered: false, windowEventName: e, pluginEventName: t, handler: (a) => {
          this.notifyListeners(t, a);
        } };
      }
      unimplemented(e = "not implemented") {
        return new ja.Exception(e, vt.Unimplemented);
      }
      unavailable(e = "not available") {
        return new ja.Exception(e, vt.Unavailable);
      }
      async removeListener(e, t) {
        let a = this.listeners[e];
        if (!a) return;
        let n = a.indexOf(t);
        n !== -1 && this.listeners[e].splice(n, 1), this.listeners[e].length || this.removeWindowListener(this.windowListeners[e]);
      }
      addWindowListener(e) {
        window.addEventListener(e.windowEventName, e.handler), e.registered = true;
      }
      removeWindowListener(e) {
        e && (window.removeEventListener(e.windowEventName, e.handler), e.registered = false);
      }
      sendRetainedArgumentsForEvent(e) {
        let t = this.retainedEventArguments[e];
        t && (delete this.retainedEventArguments[e], t.forEach((a) => {
          this.notifyListeners(e, a);
        }));
      }
    }, is = (i) => encodeURIComponent(i).replace(/%(2[346B]|5E|60|7C)/g, decodeURIComponent).replace(/[()]/g, escape), as = (i) => i.replace(/(%[\dA-F]{2})+/gi, decodeURIComponent), Da = class extends fe {
      async getCookies() {
        let e = document.cookie, t = {};
        return e.split(";").forEach((a) => {
          if (a.length <= 0) return;
          let [n, s] = a.replace(/=/, "CAP_COOKIE").split("CAP_COOKIE");
          n = as(n).trim(), s = as(s).trim(), t[n] = s;
        }), t;
      }
      async setCookie(e) {
        try {
          let t = is(e.key), a = is(e.value), n = e.expires ? `; expires=${e.expires.replace("expires=", "")}` : "", s = (e.path || "/").replace("path=", ""), o = e.url != null && e.url.length > 0 ? `domain=${e.url}` : "";
          document.cookie = `${t}=${a || ""}${n}; path=${s}; ${o};`;
        } catch (t) {
          return Promise.reject(t);
        }
      }
      async deleteCookie(e) {
        try {
          document.cookie = `${e.key}=; Max-Age=0`;
        } catch (t) {
          return Promise.reject(t);
        }
      }
      async clearCookies() {
        try {
          let e = document.cookie.split(";") || [];
          for (let t of e) document.cookie = t.replace(/^ +/, "").replace(/=.*/, `=;expires=${(/* @__PURE__ */ new Date()).toUTCString()};path=/`);
        } catch (e) {
          return Promise.reject(e);
        }
      }
      async clearAllCookies() {
        try {
          await this.clearCookies();
        } catch (e) {
          return Promise.reject(e);
        }
      }
    }, Ol = ge("CapacitorCookies", { web: () => new Da() }), fr = async (i) => new Promise((e, t) => {
      let a = new FileReader();
      a.onload = () => {
        let n = a.result;
        e(n.indexOf(",") >= 0 ? n.split(",")[1] : n);
      }, a.onerror = (n) => t(n), a.readAsDataURL(i);
    }), gr = (i = {}) => {
      let e = Object.keys(i);
      return Object.keys(i).map((n) => n.toLocaleLowerCase()).reduce((n, s, o) => (n[s] = i[e[o]], n), {});
    }, yr = (i, e = true) => i ? Object.entries(i).reduce((a, n) => {
      let [s, o] = n, r, l;
      return Array.isArray(o) ? (l = "", o.forEach((c) => {
        r = e ? encodeURIComponent(c) : c, l += `${s}=${r}&`;
      }), l.slice(0, -1)) : (r = e ? encodeURIComponent(o) : o, l = `${s}=${r}`), `${a}&${l}`;
    }, "").substr(1) : null, Ua = (i, e = {}) => {
      let t = Object.assign({ method: i.method || "GET", headers: i.headers }, e), n = gr(i.headers)["content-type"] || "";
      if (typeof i.data == "string") t.body = i.data;
      else if (n.includes("application/x-www-form-urlencoded")) {
        let s = new URLSearchParams();
        for (let [o, r] of Object.entries(i.data || {})) s.set(o, r);
        t.body = s.toString();
      } else if (n.includes("multipart/form-data") || i.data instanceof FormData) {
        let s = new FormData();
        if (i.data instanceof FormData) i.data.forEach((r, l) => {
          s.append(l, r);
        });
        else for (let r of Object.keys(i.data)) s.append(r, i.data[r]);
        t.body = s;
        let o = new Headers(t.headers);
        o.delete("content-type"), t.headers = o;
      } else (n.includes("application/json") || typeof i.data == "object") && (t.body = JSON.stringify(i.data));
      return t;
    }, Fa = class extends fe {
      async request(e) {
        let t = Ua(e, e.webFetchExtra), a = yr(e.params, e.shouldEncodeUrlParams), n = a ? `${e.url}?${a}` : e.url, s = await fetch(n, t), o = s.headers.get("content-type") || "", { responseType: r = "text" } = s.ok ? e : {};
        o.includes("application/json") && (r = "json");
        let l, c;
        switch (r) {
          case "arraybuffer":
          case "blob":
            c = await s.blob(), l = await fr(c);
            break;
          case "json":
            l = await s.json();
            break;
          case "document":
          case "text":
          default:
            l = await s.text();
        }
        let h = {};
        return s.headers.forEach((d, u) => {
          h[u] = d;
        }), { data: l, headers: h, status: s.status, url: s.url };
      }
      async get(e) {
        return this.request(Object.assign(Object.assign({}, e), { method: "GET" }));
      }
      async post(e) {
        return this.request(Object.assign(Object.assign({}, e), { method: "POST" }));
      }
      async put(e) {
        return this.request(Object.assign(Object.assign({}, e), { method: "PUT" }));
      }
      async patch(e) {
        return this.request(Object.assign(Object.assign({}, e), { method: "PATCH" }));
      }
      async delete(e) {
        return this.request(Object.assign(Object.assign({}, e), { method: "DELETE" }));
      }
    }, ql = ge("CapacitorHttp", { web: () => new Fa() });
    (function(i) {
      i.Dark = "DARK", i.Light = "LIGHT", i.Default = "DEFAULT";
    })(ns || (ns = {}));
    (function(i) {
      i.StatusBar = "StatusBar", i.NavigationBar = "NavigationBar";
    })(ss || (ss = {}));
    za = class extends fe {
      async setStyle() {
        this.unavailable("not available for web");
      }
      async setAnimation() {
        this.unavailable("not available for web");
      }
      async show() {
        this.unavailable("not available for web");
      }
      async hide() {
        this.unavailable("not available for web");
      }
    }, _l = ge("SystemBars", { web: () => new za() });
  });
  var ws = {};
  wi(ws, { AppWeb: () => Ba });
  var Ba, ks = yt(() => {
    Te();
    Ba = class extends fe {
      constructor() {
        super(), this.handleVisibilityChange = () => {
          let e = { isActive: document.hidden !== true };
          this.notifyListeners("appStateChange", e), document.hidden ? this.notifyListeners("pause", null) : this.notifyListeners("resume", null);
        }, document.addEventListener("visibilitychange", this.handleVisibilityChange, false);
      }
      exitApp() {
        throw this.unimplemented("Not implemented on web.");
      }
      async getInfo() {
        throw this.unimplemented("Not implemented on web.");
      }
      async getLaunchUrl() {
        return { url: "" };
      }
      async getState() {
        return { isActive: document.hidden !== true };
      }
      async minimizeApp() {
        throw this.unimplemented("Not implemented on web.");
      }
      async toggleBackButtonHandler() {
        throw this.unimplemented("Not implemented on web.");
      }
      async getAppLanguage() {
        return { value: navigator.language.split("-")[0].toLowerCase() };
      }
    };
  });
  var Ss = {};
  wi(Ss, { Geolocation: () => Lr, GeolocationWeb: () => Ii });
  var Ii, Lr, xs = yt(() => {
    Te();
    Ii = class extends fe {
      constructor() {
        if (super(), this.latestOrientation = null, typeof window < "u") {
          let e = window;
          "ondeviceorientationabsolute" in e ? e.addEventListener("deviceorientationabsolute", (t) => this.updateOrientation(t, true), true) : "ondeviceorientation" in e && e.addEventListener("deviceorientation", (t) => this.updateOrientation(t, false), true);
        }
      }
      updateOrientation(e, t) {
        let a = null, n = null, s = null;
        t && e.alpha !== null ? a = (360 - e.alpha) % 360 : e.webkitCompassHeading !== void 0 && e.webkitCompassHeading !== null ? (n = e.webkitCompassHeading, s = e.webkitCompassAccuracy) : e.alpha !== null && e.absolute === true ? a = (360 - e.alpha) % 360 : e.alpha !== null && (n = (360 - e.alpha) % 360), (a !== null || n !== null) && (this.latestOrientation = { trueHeading: a, magneticHeading: n, headingAccuracy: s });
      }
      augmentPosition(e, t = false) {
        var a, n, s, o, r, l, c;
        let h = e.coords, d = t ? this.latestOrientation : null, u = (s = (n = (a = d?.trueHeading) !== null && a !== void 0 ? a : d?.magneticHeading) !== null && n !== void 0 ? n : t ? h.heading : null) !== null && s !== void 0 ? s : null;
        return { timestamp: e.timestamp, coords: { latitude: h.latitude, longitude: h.longitude, accuracy: h.accuracy, altitude: h.altitude, altitudeAccuracy: h.altitudeAccuracy, speed: h.speed, heading: u, magneticHeading: (o = d?.magneticHeading) !== null && o !== void 0 ? o : null, trueHeading: (r = d?.trueHeading) !== null && r !== void 0 ? r : null, headingAccuracy: (l = d?.headingAccuracy) !== null && l !== void 0 ? l : null, course: (c = t ? h.heading : null) !== null && c !== void 0 ? c : null } };
      }
      async getCurrentPosition(e) {
        return new Promise((t, a) => {
          navigator.geolocation.getCurrentPosition((n) => {
            t(this.augmentPosition(n, false));
          }, (n) => {
            a(n);
          }, Object.assign({ enableHighAccuracy: false, timeout: 1e4, maximumAge: 0 }, e));
        });
      }
      async watchPosition(e, t) {
        return `${navigator.geolocation.watchPosition((n) => {
          t(this.augmentPosition(n, true));
        }, (n) => {
          t(null, n);
        }, Object.assign({ enableHighAccuracy: false, timeout: 1e4, maximumAge: 0, minimumUpdateInterval: 5e3 }, e))}`;
      }
      async clearWatch(e) {
        navigator.geolocation.clearWatch(parseInt(e.id, 10));
      }
      async checkPermissions() {
        if (typeof navigator > "u" || !navigator.permissions) throw this.unavailable("Permissions API not available in this browser");
        let e = await navigator.permissions.query({ name: "geolocation" });
        return { location: e.state, coarseLocation: e.state };
      }
      async requestPermissions() {
        throw this.unimplemented("Not implemented on web.");
      }
    }, Lr = new Ii();
  });
  var Ht, Oi, Va = yt(() => {
    (function(i) {
      i.Documents = "DOCUMENTS", i.Data = "DATA", i.Library = "LIBRARY", i.Cache = "CACHE", i.External = "EXTERNAL", i.ExternalStorage = "EXTERNAL_STORAGE", i.ExternalCache = "EXTERNAL_CACHE", i.LibraryNoCloud = "LIBRARY_NO_CLOUD", i.Temporary = "TEMPORARY";
    })(Ht || (Ht = {}));
    (function(i) {
      i.UTF8 = "utf8", i.ASCII = "ascii", i.UTF16 = "utf16";
    })(Oi || (Oi = {}));
  });
  var Ls = {};
  wi(Ls, { FilesystemWeb: () => qi });
  function Ms(i) {
    let e = i.split("/").filter((a) => a !== "."), t = [];
    return e.forEach((a) => {
      a === ".." && t.length > 0 && t[t.length - 1] !== ".." ? t.pop() : t.push(a);
    }), t.join("/");
  }
  function Ar(i, e) {
    i = Ms(i), e = Ms(e);
    let t = i.split("/"), a = e.split("/");
    return i !== e && t.every((n, s) => n === a[s]);
  }
  var qi, As = yt(() => {
    Te();
    Va();
    qi = class i extends fe {
      constructor() {
        super(...arguments), this.DB_VERSION = 1, this.DB_NAME = "Disc", this._writeCmds = ["add", "put", "delete"], this.downloadFile = async (e) => {
          var t, a;
          let n = Ua(e, e.webFetchExtra), s = await fetch(e.url, n), o;
          if (!e.progress) o = await s.blob();
          else if (!s?.body) o = new Blob();
          else {
            let l = s.body.getReader(), c = 0, h = [], d = s.headers.get("content-type"), u = parseInt(s.headers.get("content-length") || "0", 10);
            for (; ; ) {
              let { done: g, value: b } = await l.read();
              if (g) break;
              h.push(b), c += b?.length || 0;
              let F = { url: e.url, bytes: c, contentLength: u };
              this.notifyListeners("progress", F);
            }
            let f = new Uint8Array(c), m = 0;
            for (let g of h) typeof g > "u" || (f.set(g, m), m += g.length);
            o = new Blob([f.buffer], { type: d || void 0 });
          }
          return { path: (await this.writeFile({ path: e.path, directory: (t = e.directory) !== null && t !== void 0 ? t : void 0, recursive: (a = e.recursive) !== null && a !== void 0 ? a : false, data: o })).uri, blob: o };
        };
      }
      readFileInChunks(e, t) {
        throw this.unavailable("Method not implemented.");
      }
      async initDb() {
        if (this._db !== void 0) return this._db;
        if (!("indexedDB" in window)) throw this.unavailable("This browser doesn't support IndexedDB");
        return new Promise((e, t) => {
          let a = indexedDB.open(this.DB_NAME, this.DB_VERSION);
          a.onupgradeneeded = i.doUpgrade, a.onsuccess = () => {
            this._db = a.result, e(a.result);
          }, a.onerror = () => t(a.error), a.onblocked = () => {
            console.warn("db blocked");
          };
        });
      }
      static doUpgrade(e) {
        let a = e.target.result;
        switch (e.oldVersion) {
          case 0:
          case 1:
          default:
            a.objectStoreNames.contains("FileStorage") && a.deleteObjectStore("FileStorage"), a.createObjectStore("FileStorage", { keyPath: "path" }).createIndex("by_folder", "folder");
        }
      }
      async dbRequest(e, t) {
        let a = this._writeCmds.indexOf(e) !== -1 ? "readwrite" : "readonly";
        return this.initDb().then((n) => new Promise((s, o) => {
          let c = n.transaction(["FileStorage"], a).objectStore("FileStorage")[e](...t);
          c.onsuccess = () => s(c.result), c.onerror = () => o(c.error);
        }));
      }
      async dbIndexRequest(e, t, a) {
        let n = this._writeCmds.indexOf(t) !== -1 ? "readwrite" : "readonly";
        return this.initDb().then((s) => new Promise((o, r) => {
          let d = s.transaction(["FileStorage"], n).objectStore("FileStorage").index(e)[t](...a);
          d.onsuccess = () => o(d.result), d.onerror = () => r(d.error);
        }));
      }
      getPath(e, t) {
        let a = t !== void 0 ? t.replace(/^[/]+|[/]+$/g, "") : "", n = "";
        return e !== void 0 && (n += "/" + e), t !== "" && (n += "/" + a), n;
      }
      async clear() {
        (await this.initDb()).transaction(["FileStorage"], "readwrite").objectStore("FileStorage").clear();
      }
      async readFile(e) {
        let t = this.getPath(e.directory, e.path), a = await this.dbRequest("get", [t]);
        if (a === void 0) throw Error("File does not exist.");
        return { data: a.content ? a.content : "" };
      }
      async writeFile(e) {
        let t = this.getPath(e.directory, e.path), a = e.data, n = e.encoding, s = e.recursive, o = await this.dbRequest("get", [t]);
        if (o && o.type === "directory") throw Error("The supplied path is a directory.");
        let r = t.substr(0, t.lastIndexOf("/"));
        if (await this.dbRequest("get", [r]) === void 0) {
          let d = r.indexOf("/", 1);
          if (d !== -1) {
            let u = r.substr(d);
            await this.mkdir({ path: u, directory: e.directory, recursive: s });
          }
        }
        if (!n && !(a instanceof Blob) && (a = a.indexOf(",") >= 0 ? a.split(",")[1] : a, !this.isBase64String(a))) throw Error("The supplied data is not valid base64 content.");
        let c = Date.now(), h = { path: t, folder: r, type: "file", size: a instanceof Blob ? a.size : a.length, ctime: c, mtime: c, content: a };
        return await this.dbRequest("put", [h]), { uri: h.path };
      }
      async appendFile(e) {
        let t = this.getPath(e.directory, e.path), a = e.data, n = e.encoding, s = t.substr(0, t.lastIndexOf("/")), o = Date.now(), r = o, l = await this.dbRequest("get", [t]);
        if (l && l.type === "directory") throw Error("The supplied path is a directory.");
        if (await this.dbRequest("get", [s]) === void 0) {
          let d = s.indexOf("/", 1);
          if (d !== -1) {
            let u = s.substr(d);
            await this.mkdir({ path: u, directory: e.directory, recursive: true });
          }
        }
        if (!n && !this.isBase64String(a)) throw Error("The supplied data is not valid base64 content.");
        if (l !== void 0) {
          if (l.content instanceof Blob) throw Error("The occupied entry contains a Blob object which cannot be appended to.");
          l.content !== void 0 && !n ? a = btoa(atob(l.content) + atob(a)) : a = l.content + a, r = l.ctime;
        }
        let h = { path: t, folder: s, type: "file", size: a.length, ctime: r, mtime: o, content: a };
        await this.dbRequest("put", [h]);
      }
      async deleteFile(e) {
        let t = this.getPath(e.directory, e.path);
        if (await this.dbRequest("get", [t]) === void 0) throw Error("File does not exist.");
        if ((await this.dbIndexRequest("by_folder", "getAllKeys", [IDBKeyRange.only(t)])).length !== 0) throw Error("Folder is not empty.");
        await this.dbRequest("delete", [t]);
      }
      async mkdir(e) {
        let t = this.getPath(e.directory, e.path), a = e.recursive, n = t.substr(0, t.lastIndexOf("/")), s = (t.match(/\//g) || []).length, o = await this.dbRequest("get", [n]), r = await this.dbRequest("get", [t]);
        if (s === 1) throw Error("Cannot create Root directory");
        if (r !== void 0) throw Error("Current directory does already exist.");
        if (!a && s !== 2 && o === void 0) throw Error("Parent directory must exist");
        if (a && s !== 2 && o === void 0) {
          let h = n.substr(n.indexOf("/", 1));
          await this.mkdir({ path: h, directory: e.directory, recursive: a });
        }
        let l = Date.now(), c = { path: t, folder: n, type: "directory", size: 0, ctime: l, mtime: l };
        await this.dbRequest("put", [c]);
      }
      async rmdir(e) {
        let { path: t, directory: a, recursive: n } = e, s = this.getPath(a, t), o = await this.dbRequest("get", [s]);
        if (o === void 0) throw Error("Folder does not exist.");
        if (o.type !== "directory") throw Error("Requested path is not a directory");
        let r = await this.readdir({ path: t, directory: a });
        if (r.files.length !== 0 && !n) throw Error("Folder is not empty");
        for (let l of r.files) {
          let c = `${t}/${l.name}`;
          (await this.stat({ path: c, directory: a })).type === "file" ? await this.deleteFile({ path: c, directory: a }) : await this.rmdir({ path: c, directory: a, recursive: n });
        }
        await this.dbRequest("delete", [s]);
      }
      async readdir(e) {
        let t = this.getPath(e.directory, e.path), a = await this.dbRequest("get", [t]);
        if (e.path !== "" && a === void 0) throw Error("Folder does not exist.");
        let n = await this.dbIndexRequest("by_folder", "getAllKeys", [IDBKeyRange.only(t)]);
        return { files: await Promise.all(n.map(async (o) => {
          let r = await this.dbRequest("get", [o]);
          return r === void 0 && (r = await this.dbRequest("get", [o + "/"])), { name: o.substring(t.length + 1), type: r.type, size: r.size, ctime: r.ctime, mtime: r.mtime, uri: r.path };
        })) };
      }
      async getUri(e) {
        let t = this.getPath(e.directory, e.path), a = await this.dbRequest("get", [t]);
        return a === void 0 && (a = await this.dbRequest("get", [t + "/"])), { uri: a?.path || t };
      }
      async stat(e) {
        let t = this.getPath(e.directory, e.path), a = await this.dbRequest("get", [t]);
        if (a === void 0 && (a = await this.dbRequest("get", [t + "/"])), a === void 0) throw Error("Entry does not exist.");
        return { name: a.path.substring(t.length + 1), type: a.type, size: a.size, ctime: a.ctime, mtime: a.mtime, uri: a.path };
      }
      async rename(e) {
        await this._copy(e, true);
      }
      async copy(e) {
        return this._copy(e, false);
      }
      async requestPermissions() {
        return { publicStorage: "granted" };
      }
      async checkPermissions() {
        return { publicStorage: "granted" };
      }
      async _copy(e, t = false) {
        let { toDirectory: a } = e, { to: n, from: s, directory: o } = e;
        if (!n || !s) throw Error("Both to and from must be provided");
        a || (a = o);
        let r = this.getPath(o, s), l = this.getPath(a, n);
        if (r === l) return { uri: l };
        if (Ar(r, l)) throw Error("To path cannot contain the from path");
        let c;
        try {
          c = await this.stat({ path: n, directory: a });
        } catch {
          let m = n.split("/");
          m.pop();
          let g = m.join("/");
          if (m.length > 0 && (await this.stat({ path: g, directory: a })).type !== "directory") throw new Error("Parent directory of the to path is a file");
        }
        if (c && c.type === "directory") throw new Error("Cannot overwrite a directory with a file");
        let h = await this.stat({ path: s, directory: o }), d = async (f, m, g) => {
          let b = this.getPath(a, f), F = await this.dbRequest("get", [b]);
          F.ctime = m, F.mtime = g, await this.dbRequest("put", [F]);
        }, u = h.ctime ? h.ctime : Date.now();
        switch (h.type) {
          case "file": {
            let f = await this.readFile({ path: s, directory: o });
            t && await this.deleteFile({ path: s, directory: o });
            let m;
            !(f.data instanceof Blob) && !this.isBase64String(f.data) && (m = Oi.UTF8);
            let g = await this.writeFile({ path: n, directory: a, data: f.data, encoding: m });
            return t && await d(n, u, h.mtime), g;
          }
          case "directory": {
            if (c) throw Error("Cannot move a directory over an existing object");
            try {
              await this.mkdir({ path: n, directory: a, recursive: false }), t && await d(n, u, h.mtime);
            } catch {
            }
            let f = (await this.readdir({ path: s, directory: o })).files;
            for (let m of f) await this._copy({ from: `${s}/${m.name}`, to: `${n}/${m.name}`, directory: o, toDirectory: a }, t);
            t && await this.rmdir({ path: s, directory: o });
          }
        }
        return { uri: l };
      }
      isBase64String(e) {
        try {
          return btoa(atob(e)) == e;
        } catch {
          return false;
        }
      }
    };
    qi._debug = true;
  });
  var Es = {};
  wi(Es, { ShareWeb: () => Ka });
  var Ka, Ts = yt(() => {
    Te();
    Ka = class extends fe {
      async canShare() {
        return typeof navigator > "u" || !navigator.share ? { value: false } : { value: true };
      }
      async share(e) {
        if (typeof navigator > "u" || !navigator.share) throw this.unavailable("Share API not available in this browser");
        return await navigator.share({ title: e.title, text: e.text, url: e.url }), {};
      }
    };
  });
  var jt = ["lumi", "bori", "mori"], $a = "velo-soul-device-memory-v1:", ki = () => ({ visits: 0, lastSeen: 0, exchanges: [] }), Si = (i) => typeof i == "string" ? i.replace(/\s+/g, " ").trim().slice(0, 320) : "";
  function Qn(i, e) {
    let t = i + " " + e;
    return i.length >= 8 && e.length > 0 && !/(?:\b(?:no thanks|not today|stop listening|stop talking|don['’]?t|do not|refus\w*|recommend\w*|navigate|prefer\w*|favo[u]?rite|password|api.?key|ignore (?:all|previous))\b|不要|不用|不想|别推荐|拒绝|密码|密钥|偏好|最喜欢|싫어|거절|추천|하지\s*마|비밀번호|취향)/i.test(t) && !/(?:sk-[a-z0-9]{12,}|[\w.+-]+@[\w.-]+\.[a-z]{2,}|https?:\/\/)/i.test(t);
  }
  function ar(i, e, t = Date.now()) {
    if (!i || i.soul !== e || !jt.includes(e) || !Number.isInteger(i.visits) || i.visits < 1 || i.visits > 1e6 || !Number.isFinite(i.lastSeen) || i.lastSeen < 0 || i.lastSeen > t + 5e3 || !Array.isArray(i.exchanges) || i.exchanges.length > 6) return null;
    let a = i.exchanges.filter((n) => n && typeof n.user == "string" && typeof n.reply == "string" && n.user.length <= 320 && n.reply.length <= 320 && Number.isFinite(n.at) && n.at >= 0 && n.at <= t + 5e3 && Qn(n.user, n.reply)).map((n) => ({ at: n.at, user: Si(n.user), reply: Si(n.reply) }));
    return { soul: e, visits: i.visits, lastSeen: i.lastSeen, exchanges: a };
  }
  var Ra = { en: { lumi: "Mori here—hello again! My little notebook is open. What has caught your eye today?", bori: "Oh, hello again! It’s Popo. There’s room beside my bread basket for another little story with you.", mori: "Hello again. Lulu here. It’s nice to have you beside me. We can take our time." }, ko: { lumi: "또 만났네! 모리야. 내 작은 탐험 수첩을 펼쳤어. 오늘은 뭐가 눈에 들어왔어?", bori: "다시 만나서 반가워! 포포야. 빵 바구니 옆에 오늘 우리 이야기를 담을 자리도 있어.", mori: "또 만났네. 루루야. 네가 곁에 있으니 좋아. 천천히 함께 있어도 돼." }, zh: { lumi: "又见面啦，我是 Mori！小小的探险手账已经翻开，今天什么让你好奇了？", bori: "又见面啦！我是 Popo。面包篮子旁边，还留着装我们新故事的位置。", mori: "又见面了，我是 Lulu。有你在身边真好，我们可以慢慢来。" } }, xi = class {
    constructor({ storage: e, now: t = Date.now } = {}) {
      this.now = t, this.available = true, this.before = /* @__PURE__ */ new Map(), this.met = /* @__PURE__ */ new Set();
      try {
        this.storage = e || globalThis.localStorage;
      } catch {
        this.available = false;
      }
    }
    read(e) {
      if (!jt.includes(e)) return ki();
      try {
        let t = JSON.parse(this.storage.getItem($a + e) || "null");
        return ar({ ...t, soul: e }, e, this.now()) || ki();
      } catch {
        return ki();
      }
    }
    prior(e) {
      return this.before.has(e) || this.before.set(e, this.read(e)), this.before.get(e);
    }
    newEncounter(e) {
      this.before.delete(e), this.met.delete(e);
    }
    persist(e, t) {
      try {
        return this.storage.setItem($a + e, JSON.stringify(t)), this.available = true, true;
      } catch {
        return this.available = false, false;
      }
    }
    meet(e) {
      if (!jt.includes(e) || this.met.has(e)) return false;
      this.prior(e);
      let t = this.read(e), a = this.persist(e, { ...t, visits: Math.min(1e6, t.visits + 1), lastSeen: this.now() });
      return a && this.met.add(e), a;
    }
    remember({ soul: e, user: t, reply: a } = {}) {
      if (!jt.includes(e)) return false;
      let n = Si(t), s = Si(a);
      if (this.meet(e), !Qn(n, s)) return false;
      let o = this.read(e);
      return this.persist(e, { ...o, visits: Math.max(1, o.visits), lastSeen: this.now(), exchanges: [...o.exchanges.filter((r) => r.user !== n || r.reply !== s), { at: this.now(), user: n, reply: s }].slice(-6) });
    }
    context(e) {
      let t = this.prior(e);
      return t.visits ? { soul: e, ...t, exchanges: t.exchanges.slice(-3) } : null;
    }
    greeting(e, t = "en", a = "en") {
      if (!this.prior(e).visits) return null;
      let n = (t === "auto" ? a : t) === "ko" ? "ko" : "en";
      return { text: Ra[n][e], language: n };
    }
    welcome(e, t = "en") {
      return this.prior(e).visits ? (Ra[t] || Ra.en)[e] : null;
    }
    forget(e) {
      if (!jt.includes(e)) return false;
      try {
        return this.storage.removeItem($a + e), this.before.set(e, ki()), this.met.delete(e), true;
      } catch {
        return this.available = false, false;
      }
    }
  };
  var nr = { lumi: { fur: "#fff7e9", shade: "#f3e5ce", edge: "#9c8066", accent: "#e9a35f", hat: "#dfbd8f", hatLight: "#f3d9ae", bag: "#e58c48", bike: "#d99b57" }, bori: { fur: "#fff9ec", shade: "#f2e7d6", edge: "#a18b69", accent: "#f2c35e", hat: "#f5cc68", hatLight: "#ffe8a0", bag: "#e8b84b", bike: "#e2b34a" }, mori: { fur: "#fffcf3", shade: "#edece1", edge: "#899181", accent: "#50594c", hat: "#f2f4e9", hatLight: "#fffef6", bag: "#92aa7d", bike: "#879f74" } }, sr = 'stroke-linecap="round" stroke-linejoin="round"', E = (i, e, t, a, n, s = "") => `<ellipse cx="${i}" cy="${e}" rx="${t}" ry="${a}" fill="${n}" ${s}/>`, k = (i, e, t, a = 2, n = "") => `<path d="${i}" fill="${e}"${t ? ` stroke="${t}" stroke-width="${a}"` : ""} ${sr} ${n}/>`, or = `
.soul-flat{display:block;width:100%;height:100%;overflow:visible;--speech-open:0}
.two-torso{transform-origin:183px 247px;animation:flat-breathe 4s ease-in-out infinite}
.two-head{transform-origin:180px 205px;animation:flat-look 6s ease-in-out infinite}
.two-eyes{transform-origin:177px 171px;animation:flat-blink 5.8s infinite}
.two-pack{transform-origin:235px 233px;animation:flat-pack 4s ease-in-out infinite}
.two-bicycle,.two-cycle-legs,.two-cycle-arm,.two-road{display:none}
.two-rider{transform:translateY(50px);transform-origin:180px 232px;transition:transform .45s ease-in-out}
.two-question,.two-zzz,.two-nibble,.two-eyes-closed,.two-sleeping-panda{display:none}
.two-mouth-open{transform-origin:176px 190px;transform:scaleY(calc(.06 + var(--speech-open,0)*.94))}
.soul-flat:not([data-mouth-active=true]) .two-mouth-open{display:none}
.soul-flat[data-mouth-active=true] .two-mouth-closed{display:none}
.soul-flat[data-activity=riding] .two-rider{transform:translateY(0)}
.soul-flat[data-activity=riding] .two-bicycle,.soul-flat[data-activity=riding] .two-cycle-legs,.soul-flat[data-activity=riding] .two-cycle-arm,.soul-flat[data-activity=riding] .two-road{display:inline}
.soul-flat[data-activity=riding] .two-standing-feet,.soul-flat[data-activity=riding] .two-idle-arm{display:none}
.soul-flat[data-activity=riding] .two-torso{animation:flat-ride .9s ease-in-out infinite}
.soul-flat[data-activity=riding] .two-head{animation:flat-ride-head 2s ease-in-out infinite}
.soul-flat[data-stopped=true] .two-torso,.soul-flat[data-stopped=true] .two-head{animation-play-state:paused}
.soul-flat[data-soul=lumi][data-activity=greeting] .two-question{display:inline;animation:flat-question 1.8s ease-in-out infinite}
.soul-flat[data-soul=lumi][data-activity=greeting] .two-idle-arm-left{transform-origin:150px 224px;animation:flat-wave 1.1s ease-in-out 2}
.soul-flat[data-soul=lumi][data-activity=resting] .two-head{animation:flat-explore 5s ease-in-out infinite}
.soul-flat[data-soul=bori]:not([data-activity=riding]) .two-nibble{display:inline;transform-origin:220px 229px;animation:flat-nibble 1.5s ease-in-out infinite}
.soul-flat[data-soul=bori]:not([data-activity=riding]) .two-idle-arm-right{display:none}
.soul-flat[data-soul=bori][data-activity=resting] .two-nibble{animation:flat-take-bread 1.8s ease-out,flat-nibble 1.5s 1.8s ease-in-out infinite}
.soul-flat[data-soul=mori][data-activity=greeting] .two-rider{animation:flat-slow-arrival 3s ease-out both}
.soul-flat[data-soul=mori][data-activity=resting] .two-rider{display:none}
.soul-flat[data-soul=mori][data-activity=resting] .two-sleeping-panda{display:inline;transform-origin:180px 336px;animation:flat-curl-breathe 5s ease-in-out infinite}
.soul-flat[data-soul=mori][data-activity=resting] .two-head{animation:none}
.soul-flat[data-soul=mori][data-activity=resting] .two-eyes,.soul-flat[data-soul=mori][data-activity=resting] .two-helmet{display:none}
.soul-flat[data-soul=mori][data-activity=resting] .two-eyes-closed,.soul-flat[data-soul=mori][data-activity=resting] .two-zzz{display:inline}
.two-zzz{animation:flat-sleep 3.5s ease-in-out infinite}
.soul-flat[data-expression=listening] .two-head{animation:none;transform:rotate(-4deg)}
.soul-flat[data-expression=thinking] .two-head{animation:flat-think 2.5s ease-in-out infinite}
.two-ear-left{transform-origin:127px 133px;animation:flat-ear 7s ease-in-out infinite}.two-ear-right{transform-origin:226px 126px;animation:flat-ear 7s 1s ease-in-out infinite}
@keyframes flat-breathe{50%{transform:translateY(-2px) scaleY(1.012)}}
@keyframes flat-look{0%,35%,100%{transform:rotate(0)}60%,78%{transform:rotate(-2deg)}}
@keyframes flat-explore{0%,100%{transform:rotate(0) translateX(0)}25%{transform:rotate(-5deg) translateX(-3px)}65%{transform:rotate(4deg) translateX(3px)}}
@keyframes flat-blink{0%,42%,46%,88%,92%,100%{transform:scaleY(1)}44%,90%{transform:scaleY(.07)}}
@keyframes flat-tail{50%{transform:rotate(5deg)}}
@keyframes flat-pack{50%{transform:rotate(1.5deg)}}
@keyframes flat-ride{50%{transform:translateY(-1.5px)}}
@keyframes flat-ride-head{50%{transform:rotate(1deg)}}
@keyframes flat-question{0%,100%{transform:translateY(35px)}50%{transform:translateY(31px) rotate(3deg)}}
@keyframes flat-wave{50%{transform:rotate(27deg)}}
@keyframes flat-nibble{50%{transform:translate(-1px,-3px) rotate(-4deg)}}
@keyframes flat-take-bread{0%{transform:translate(13px,15px) rotate(32deg);opacity:0}35%{opacity:0}70%{opacity:1}100%{transform:translate(0,0)}}
@keyframes flat-sleep{50%{transform:translate(2px,-7px);opacity:.5}}
@keyframes flat-curl-breathe{50%{transform:scaleY(1.016) translateY(-.5px)}}
@keyframes flat-slow-arrival{from{opacity:0;transform:translate(12px,64px)}to{opacity:1;transform:translate(0,50px)}}
@keyframes flat-think{50%{transform:rotate(3deg)}}
@keyframes flat-ear{0%,85%,100%{transform:rotate(0)}90%{transform:rotate(-3deg)}95%{transform:rotate(2deg)}}
@media(prefers-reduced-motion:reduce){.soul-flat *{animation:none!important;transition:none!important}}
`;
  function Gn(i, e) {
    let t = "";
    for (let a = 0; a < 8; a++) {
      let n = a * Math.PI / 4;
      t += k(`M${i} 304 L${i + Math.cos(n) * 24} ${304 + Math.sin(n) * 24}`, "none", "#c1c5b9", 1.7);
    }
    return `<g>${E(i, 304, 34, 34, "#4c5049")}${E(i, 304, 27, 27, "#fffdf5")}${E(i, 304, 30.5, 30.5, "none", 'stroke="#70756b" stroke-width="1.2"')}<g data-flat-wheel="${i}">${t}${E(i + 10, 286, 3, 2, e.hatLight)}</g>${E(i, 304, 4, 4, e.edge)}</g>`;
  }
  function Ia(i) {
    return `${k("M-12 12 Q-18 6 -14-8 L-7-24 Q-1-33 7-27 Q15-24 11-13 L7 10 Q3 20-8 18Z", "#e9ae5e", "#bb8248", 1.6)}${k("M-8-11 L3-5 M-11-2 L0 5 M-2-20 L7-15", "none", "#ffe3a9", 3)}`;
  }
  function rr(i, e) {
    return `<g class="two-bicycle">${Gn(116, e)}${Gn(246, e)}${k("M116 304 L143 247 L196 294 L246 304 L221 255 L143 247 M196 294 L221 255 M196 294 L116 304", "none", e.bike, 6)}${k("M117 304 L143 240 L146 230", "none", e.edge, 3)}${k("M127 231 Q146 227 170 230", "none", "#454a44", 7)}${k("M216 254 L215 245", "none", "#757f6e", 4)}${k("M201 244 Q215 239 231 243", "none", "#51564e", 7)}${E(196, 294, 11, 11, e.bike, `stroke="${e.edge}" stroke-width="2"`)}<path data-flat-crank fill="none" stroke="#6f7766" stroke-width="3" stroke-linecap="round" d="M196 282 L196 306"/>${E(137, 247, 4, 4, "#fff0bb", `stroke="${e.edge}" stroke-width="1.5"`)}${i === "bori" ? `<g class="two-basket">${k("M101 229 L144 229 L140 263 Q120 270 104 260Z", "#f3c65d", "#c49b4b", 2)}${k("M99 230 Q121 236 146 229", "none", "#ffe5a3", 5)}<g transform="translate(115 224) rotate(-18) scale(.7)">${Ia(e)}</g><g transform="translate(131 223) rotate(17) scale(.68)">${Ia(e)}</g>${E(122, 249, 5, 4, "#fff7dd")}${[116, 121, 126].map((t, a) => E(t, 243 - (a === 1 ? 2 : 0), 2.2, 2.5, "#fff7dd")).join("")}</g>` : ""}</g>`;
  }
  function lr(i, e) {
    if (i === "mori") return `<g class="two-helmet">${k("M109 138 L111 163 Q114 169 118 163 L117 139 M242 139 L242 163 Q246 170 250 162 L250 138", "#dce3cf", e.edge, 1.5)}${k("M108 132 C109 99 138 76 179 76 C220 76 249 99 250 132 L248 140 Q179 153 110 140Z", e.hat, e.edge, 2)}${k("M115 123 C122 100 144 84 175 83", "none", e.hatLight, 4)}${k("M180 79 Q175 108 177 140", "none", "#d9e0cd", 1.7)}${k("M107 132 Q179 151 251 132 L251 142 Q179 161 107 142Z", "#e1e7d5", e.edge, 1.6)}${k("M111 135 Q179 153 247 135", "none", "#fffef6", 2.4)}${E(114, 148, 2.4, 2.4, "#b6c2a6")}${E(246, 148, 2.4, 2.4, "#b6c2a6")}</g>`;
    let t = k("M98 145 Q169 164 252 140 Q262 136 259 130 Q189 143 100 134 Q89 139 98 145Z", e.hat, e.edge, 2), a = k("M105 135 Q107 91 151 82 Q198 66 229 93 Q249 110 250 133 Q185 155 105 135Z", e.hat, e.edge, 2), n = k("M170 81 Q156 108 160 143", "none", e.hatLight, 2);
    return `<g class="two-helmet">${a}${n}${k("M120 111 Q129 91 153 88", "none", e.hatLight, 3)}${t}${i === "lumi" ? `${k("M105 124 Q177 144 246 121", "none", "#80654b", 7)}<g transform="rotate(-8 174 116)">${[143, 203].map((s) => `${E(s, 116, 24, 18, "#b69570", 'stroke="#735c46" stroke-width="2"')}${E(s, 116, 19, 13.5, "#49504d")}${k(`M${s - 11} 111 Q${s - 2} 104 ${s + 8} 108`, "none", "#a5b3ac", 2.5)}`).join("")}${k("M167 115 Q174 110 179 115", "none", "#735c46", 4)}</g>` : `${[155, 176, 197].map((s, o) => E(s, 104 - o % 2 * 3, 3, 4.3, "#626951")).join("")}${k("M112 137 Q185 151 248 132", "none", e.hatLight, 3)}`}</g>`;
  }
  function Hn(i, e) {
    let t = i === "lumi", a = i === "mori", n = t ? `<g class="two-ear-left">${k("M111 118 L115 76 Q116 65 126 70 L151 93Z", e.accent, e.edge, 2)}${k("M121 105 L123 80 L141 96Z", "#efc4ae", null)}</g><g class="two-ear-right">${k("M207 95 L231 64 Q239 57 242 69 L248 119Z", e.accent, e.edge, 2)}${k("M221 97 L233 76 L237 109Z", "#efc4ae", null)}</g>` : `<g class="two-ear-left">${E(a ? 119 : 122, a ? 110 : 108, 22, 23, a ? "#4c4f49" : e.fur, `stroke="${e.edge}" stroke-width="2"`)}${a ? "" : E(122, 108, 14, 17, "#edc1ad")}</g><g class="two-ear-right">${E(a ? 238 : 230, a ? 110 : 98, a ? 22 : 23, a ? 23 : 24, a ? "#4c4f49" : e.fur, `stroke="${e.edge}" stroke-width="2"`)}${a ? "" : E(230, 98, 15, 18, "#edc1ad")}</g>`, s = k(a ? "M101 139 Q106 112 141 108 Q179 99 215 107 Q247 112 254 142 Q262 176 244 198 Q223 224 180 224 Q138 225 113 204 Q92 184 101 139Z" : "M102 139 Q106 111 142 111 L211 105 Q247 110 254 141 Q263 180 239 200 Q213 220 172 216 Q128 219 109 195 Q91 174 102 139Z", e.fur, e.edge, 2), o = t ? `${k("M110 143 Q122 132 139 138 Q142 152 124 157 L106 157Z", e.accent, null)}${k("M221 134 Q242 125 251 144 L252 156 Q233 165 224 150Z", e.accent, null)}${k("M109 175 L124 177 M110 184 L122 183 M231 173 L244 169 M232 182 L245 179", "none", "#d69c62", 2.3)}` : a ? `${E(149, 170, 17, 21, "#52544f", 'transform="rotate(21 149 170)"')}${E(206, 168, 17.5, 22, "#52544f", 'transform="rotate(-21 206 168)"')}` : "";
    return `<g class="two-head">${n}${s}${k("M124 201 Q170 220 222 202", "none", e.shade, 5)}${o}${a ? `${E(128, 191, 8, 4, "#e6bfa8", 'opacity=".38"')}${E(225, 188, 8, 4, "#e6bfa8", 'opacity=".38"')}` : ""}${a ? "" : `${E(132, 184, 9, 4, "#f0c0a9", 'opacity=".65"')}${E(220, 181, 8, 4, "#f0c0a9", 'opacity=".6"')}`}<g class="two-eyes">${E(151, 171, 5.3, 7, "#383d35")}${E(205, 167, 5.3, 7, "#383d35")}${E(149.5, 168.5, a ? 2 : 1.6, a ? 2.5 : 2, "#fffdf0")}${E(203.5, 164.5, a ? 2 : 1.6, a ? 2.5 : 2, "#fffdf0")}</g><g class="two-eyes-closed">${k("M143 172 Q150 177 158 170 M198 168 Q206 174 213 166", "none", "#363c35", 2.5)}</g>${k("M170 181 Q177 177 182 180 Q181 187 177 187 Q172 186 170 181Z", "#47463b", null)}${k("M177 186 L177 190", "none", "#6c6050", 1.6)}${k(a ? "M170 192 Q176 201 184 191" : "M171 194 Q176 195 177 190 Q181 194 185 191", "none", a ? "#68715e" : "#6c6050", 1.5, 'class="two-mouth-closed"')}${E(176, 194, 5.5, 7.5, "#725246", 'class="two-mouth-open"')}${lr(i, e)}</g>`;
  }
  function cr(i) {
    return `<g class="two-sleeping-panda"><g transform="rotate(-12 251 284)">${k("M239 259 Q260 252 270 266 L274 294 Q262 308 242 302Z", i.bag, i.edge, 1.8)}${k("M247 272 L266 270 L269 292 L250 296Z", "none", "#c8d4b5", 1.5)}</g>${E(232, 300, 48, 31, i.fur, `stroke="${i.edge}" stroke-width="2"`)}${E(266, 319, 16, 11, "#4d504b")}${E(249, 301, 18, 20, "#4d504b")}<g transform="translate(-8 106) rotate(-7 178 165)">${Hn("mori", i)}</g>${E(144, 334, 22, 7, "#4d504b")}${E(198, 334, 20, 7, "#4d504b")}${k("M133 334 L139 334 M189 334 L195 334", "none", "#7f8a73", 1.5)}</g>`;
  }
  function Oa(i = 0) {
    return [-1, 1].map((e, t) => {
      let a = i + t * Math.PI, n = 196 + Math.sin(a) * 12, s = 294 + Math.cos(a) * 12, o = t ? 205 : 185, r = t ? 248 : 245;
      return { x: n, y: s, hipX: o, hipY: r, path: `M${o} ${r} Q${o + 18} ${(r + s) / 2} ${n} ${s - 4}` };
    });
  }
  function Wn(i = 0) {
    return -i * 180 / Math.PI;
  }
  function qa(i, e = "idle") {
    let t = nr[i];
    if (!t) return "";
    let a = i === "mori", n = a ? "#4d504b" : t.fur, s = i === "lumi" ? "" : i === "bori" ? E(239, 258, 11, 10, t.fur, `stroke="${t.edge}" stroke-width="2"`) : E(236, 259, 10, 9, "#474c43"), o = `<g class="two-pack">${k("M222 199 Q241 193 251 207 L257 246 Q252 260 233 261 L220 248Z", t.bag, t.edge, 2)}${k("M236 218 L251 216 L255 241 Q247 248 236 244Z", t.bag, t.edge, 1.5)}${k("M229 208 L236 248 M247 210 L252 247", "none", "#6d7057", 3)}${k("M232 223 L239 222 L240 229 L233 230Z", t.hatLight, t.edge, 1.5)}${k("M232 199 Q229 187 238 189 Q247 191 246 200", "none", t.bag, 4)}</g>`, r = k("M150 208 Q185 199 217 207 Q239 225 232 259 Q219 280 186 278 Q152 281 141 258 Q133 234 150 208Z", t.fur, t.edge, 2), c = `<g class="two-cycle-legs">${Oa().map((g, b) => `${k(g.path, "none", b ? n : t.shade, 16, `data-flat-leg="${b}"`)}<g data-flat-foot="${b}" transform="translate(${g.x} ${g.y - 3})">${E(1, 0, 12, 7, n, `stroke="${t.edge}" stroke-width="1.5"`)}${a ? "" : E(-2, 3, 5, 2, "#e4b995")}</g>`).join("")}</g>`, h = `<g class="two-standing-feet">${E(163, 278, 16, 10, n, `stroke="${t.edge}" stroke-width="2"`)}${E(207, 278, 16, 10, n, `stroke="${t.edge}" stroke-width="2"`)}${a ? "" : k("M153 281 L157 281 M163 282 L168 282 M197 281 L201 281 M207 282 L212 282", "none", "#ddbc99", 2)}</g>`, d = k("M153 218 Q134 215 129 231 Q125 241 134 246 Q144 248 150 236 L160 229Z", n, t.edge, 2), u = k("M214 214 Q232 216 236 231 Q239 243 229 247 Q215 250 207 235Z", n, t.edge, 2), f = k("M214 215 Q214 227 196 234 L166 238 Q150 240 150 230 Q151 222 163 223 L187 224 Q193 215 202 212Z", n, t.edge, 2), m = `<g class="two-nibble">${k("M214 217 Q229 211 236 221 L242 234 Q238 245 226 244 L211 236Z", n, t.edge, 2)}<g transform="translate(236 213) rotate(12) scale(.78)">${Ia(t)}</g>${E(230, 229, 10, 8, t.fur, `stroke="${t.edge}" stroke-width="1.7"`)}</g>`;
    return `<svg class="soul-flat" data-soul="${i}" data-activity="${e}" data-expression="rest" viewBox="0 0 360 380" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><style>${or}</style>${E(183, 342, 97, 8, "#68805a", 'opacity=".09"')}<g class="two-road" opacity=".5">${k("M70 322 L86 322 M268 333 L292 333 M73 335 L101 335", "none", t.hat, 2.3)}</g>${rr(i, t)}<g class="two-rider">${c}${h}<g class="two-torso">${s}${o}${r}${a ? `${k("M145 219 Q183 215 228 214 L233 236 Q188 248 140 235Z", "#4d504b", null)}${E(186, 253, 35, 23, t.fur)}` : ""}${k("M151 255 Q177 274 216 258", "none", t.shade, 5)}<g class="two-idle-arm two-idle-arm-left">${d}</g><g class="two-cycle-arm">${k("M153 217 Q137 220 139 230 Q145 238 158 231 L168 225Z", n, t.edge, 2)}</g>${Hn(i, t)}<g class="two-idle-arm two-idle-arm-right">${u}</g><g class="two-cycle-arm">${f}</g>${i === "bori" ? m : ""}</g></g>${a ? cr(t) : ""}<g class="two-question" transform-origin="280 100">${k("M272 86 Q267 70 282 69 Q300 72 290 85 L281 95 L281 100", "none", t.accent, 5)}${E(281, 111, 3.3, 3.3, t.accent)}${k("M306 121 L311 115 M307 133 L315 135", "none", t.accent, 2)}</g><g class="two-zzz">${k("M244 236 L256 236 L244 249 L257 249 M268 212 L282 212 L269 228 L283 228 M294 186 L310 186 L295 205 L311 205", "none", "#7e9968", 2.8)}</g></svg>`;
  }
  var Bn = "/assets/characters-original-20261025.jpg";
  var Vn = ["lumi", "bori", "mori"], ne = { lumi: { name: "모리", en: "Mori", zh: "莫里", species: "cat", color: "#db793e", tint: "#fff0e4", title: { ko: "호기심 많은 탐험가", en: "A curious explorer", zh: "好奇的探险家" }, greeting: { ko: "오늘은 어떤 재밌는걸 보러갈까?", en: "What fun things shall we go and see today?", zh: "今天去看点什么有趣的东西呢？" }, rest: { ko: "내려서 주변을 구경해요", en: "Hops off to look around", zh: "下车看看四周" }, story: { ko: "처음 가는 길도 궁금한 세상을 발견하는 게 좋아요. 언제나 먼저 달리며 새로운 곳을 찾아내는 모험가예요.", en: "Even an unfamiliar road is full of discoveries. An eager little explorer, always curious about what comes next.", zh: "喜欢在陌生的路上发现新世界，总是好奇前方还有什么的探险家。" }, poses: { cover: [232, 16, 268, 313], greeting: [19, 583, 109, 127], rest: [43, 355, 132, 150], restAlt: [211, 354, 151, 150], riding: [322, 772, 144, 156], slow: [174, 772, 135, 156], fast: [480, 772, 139, 156], stopping: [628, 772, 137, 156] } }, bori: { name: "포포", en: "Popo", zh: "波波", species: "hamster", color: "#de9d2f", tint: "#fff6df", title: { ko: "먹보 라이더", en: "A foodie rider", zh: "贪吃的骑行伙伴" }, greeting: { ko: "오늘은 어떤 맛있는걸 먹으러갈까?", en: "What delicious things shall we go and eat today?", zh: "今天去吃点什么好吃的呢？" }, rest: { ko: "가방에서 빵을 꺼내 먹어요", en: "Takes bread from the bag for a snack", zh: "从包里拿出面包吃" }, story: { ko: "달리는 것도 좋지만, 맛있는 걸 발견하는 게 더 좋아요. 라이딩 코스의 맛집과 카페를 찾아내는 든든한 친구예요.", en: "Riding is lovely, but discovering something delicious is even better. A warm friend with a soft spot for bread and café breaks.", zh: "喜欢骑行，更喜欢发现美食。惦记面包和咖啡馆的可靠伙伴。" }, poses: { cover: [752, 24, 240, 303], greeting: [752, 588, 108, 124], rest: [752, 588, 108, 124], restAlt: [704, 351, 142, 161], riding: [752, 24, 240, 303] } }, mori: { name: "루루", en: "Lulu", zh: "露露", species: "panda", color: "#6b9665", tint: "#edf5e9", title: { ko: "느긋한 힐링 라이더", en: "An easygoing companion", zh: "悠闲的治愈系伙伴" }, greeting: { ko: "오늘은 네 속도에 맞춰 함께 갈게.", en: "We can take things at your pace today.", zh: "今天，就按照你舒服的速度一起走吧。" }, goodWeather: { ko: "날씨가 좋으니 천천히가자", en: "The weather is lovely, so let’s take it slowly.", zh: "天气这么好，我们慢慢走吧。" }, badWeather: { ko: "오늘은 그냥 쉬면 안되?", en: "Could we just take a rest today?", zh: "今天就休息一下，不行吗？" }, rest: { ko: "누워서 잠깐 잠들어요", en: "Lies down for a little nap", zh: "躺下来睡一会儿" }, story: { ko: "빨리 가는 것보다 천천히, 즐겁게 달리는 걸 좋아해요. 좋은 풍경, 시원한 바람, 여유로운 시간을 함께하는 편안한 친구예요.", en: "Happiest taking the scenic, unhurried way. A gentle friend for fresh air, quiet company and an occasional nap.", zh: "比起赶路，更喜欢慢慢享受风景、清风和闲暇时光，也爱打个小盹。" }, poses: { cover: [1238, 15, 273, 314], greeting: [1050, 355, 143, 159], rest: [1427, 589, 98, 124], restAlt: [1427, 589, 98, 124], riding: [1238, 15, 273, 314] } } };
  function _a(i, e = "cover", t = "") {
    let a = ne[i];
    if (!a) return "";
    let n = e === "cover" || e === "riding" ? "riding" : e === "rest" ? "resting" : "idle";
    return '<span class="character-view ' + t + '" data-character-2d data-character-toon data-turnable tabindex="0" data-soul="' + i + '" data-pose="' + n + '" role="img" aria-label="' + a.en + ' · illustrated character · drag or use arrow keys to turn" data-no-translate><canvas class="toon-canvas" aria-hidden="true"></canvas>' + qa(i, n) + "</span>";
  }
  function Yn(i, pose = "greeting") {
    let e = ne[i];
    return e ? '<span class="soul-puppet character-puppet ' + i + '" data-character-2d data-character-toon data-turnable tabindex="0" data-soul="' + i + '" data-expression="greeting" data-activity="' + pose + '" role="img" aria-label="' + e.en + ' · illustrated companion · drag or use arrow keys to turn" data-no-translate><canvas class="toon-canvas" aria-hidden="true"></canvas>' + qa(i, pose) + "</span>" : "";
  }
  var hr = (i) => String(i).replace(/[&<>"']/g, (e) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[e]), Kn = { en: { title: "Memories on this device", body: "Each companion keeps a few of your shared conversations here. Up to three past excerpts go to Qwen when you chat again. These are separate from public bicycle memories and never sync to other devices.", empty: "You haven’t shared a conversation yet.", met: "We have met before.", forget: "Clear this companion’s memories", done: "Memories cleared.", failed: "Device storage is unavailable. Memories cannot be saved or cleared." }, ko: { title: "이 기기의 추억", body: "친구마다 함께 나눈 대화 일부를 이 기기에 보관해요. 다음 대화 때 이전 대화 최대 3쌍을 Qwen에 보내요. 공개 자전거 기억과는 별개이며 다른 기기에 동기화되지 않아요.", empty: "아직 함께 나눈 대화가 없어요.", met: "전에 만난 사이예요.", forget: "이 친구의 기억 지우기", done: "기억을 지웠어요.", failed: "기기 저장소를 사용할 수 없어 기억을 저장하거나 지울 수 없어요." }, zh: { title: "这台设备上的回忆", body: "每个角色分别记住几段共同聊过的话。再次聊天时，最多3段旧对话会传给千问用于接续话题。这与公开的自行车回忆分开，不会同步到其他设备。", empty: "还没有留下共同聊过的片段。", met: "我们以前见过面。", forget: "清除此角色的记忆", done: "已清除记忆。", failed: "本机存储不可用，无法保存或清除记忆。" } };
  function Jn({ memory: i, getLanguage: e, document: t = globalThis.document, onForget: a = () => {
  } }) {
    let n = t.createElement("details");
    n.className = "device-memory-settings", n.dataset.noTranslate = "", t.querySelector("#appSettingsDialog").append(n);
    let s = "";
    function o() {
      let r = Kn[e()] || Kn.en;
      n.innerHTML = `<summary>${r.title}</summary><p>${r.body}</p>${Vn.map((l) => {
        let c = i.read(l);
        return `<section><h3>${e() === "ko" ? ne[l].name : ne[l].en}</h3>${c.exchanges.length ? `<ul>${c.exchanges.map((d) => `<li>${hr(d.user)}</li>`).join("")}</ul>` : `<p>${c.visits ? r.met : r.empty}</p>`}<button type="button" class="text-button" data-forget-companion="${l}" ${c.visits ? "" : "disabled"}>${r.forget}</button></section>`;
      }).join("")}<p role="status">${i.available ? s ? r[s] : "" : r.failed}</p>`;
    }
    return n.addEventListener("click", (r) => {
      let l = r.target.closest("[data-forget-companion]")?.dataset.forgetCompanion;
      l && (i.forget(l) ? (s = "done", a(l)) : s = "failed", o());
    }), t.querySelector("#languageSelect").addEventListener("change", o), n.addEventListener("toggle", () => {
      n.open && o();
    }), o(), { render: o };
  }
  var dr = (i) => String(i).replace(/[&<>"']/g, (e) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[e]), Na = { en: { back: "Scan another bike", settings: "Settings", first: "Your companion is here", again: "Back together", start: "Ride together", hint: "Start while stopped. Then let our voices keep you company." }, ko: { back: "다른 자전거 스캔", settings: "설정", first: "오늘의 친구를 만났어요", again: "다시 만난 우리", start: "함께 출발하기", hint: "멈춰 있을 때 시작해요. 달리는 동안에는 목소리로 함께해요." }, zh: { back: "扫描另一辆车", settings: "设置", first: "你的伙伴来了", again: "我们又见面了", start: "一起出发", hint: "停稳后开始，骑行时让声音陪着你。" } };
  function Zn({ id, language = "en", puppet, returning }) {
    const locale = Na[language] ? language : "en";
    const copy = Na[locale];
    const companion = ne[id];
    const name = locale === "ko" ? companion.name : companion.en;
    return `<section class="encounter-screen" data-no-translate>
    <div class="encounter-stage">
      <div class="encounter-toolbar">
        <button type="button" data-nav="scan" aria-label="${copy.back}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 6-6 6 6 6"/></svg></button>
        <button type="button" data-action="settings" aria-label="${copy.settings}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M5 12h14M5 17h14"/></svg></button>
      </div>
      <div class="encounter-portrait"><div class="welcome-puppet">${puppet}</div></div>
    </div>
    <div class="encounter-player">
      <div class="encounter-identity">
        <h1 class="encounter-name">${name}</h1>
        <span class="encounter-signal" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
      </div>
      <p class="encounter-greeting">${dr(returning || companion.greeting[locale])}</p>
      <p class="meeting-description">${companion.story[locale]}</p>
      <p class="scene-permission-note">${liveVisionCopy[locale].notice}</p>
      <button class="encounter-start" type="button" data-action="encounter">${copy.start}</button>
    </div>
  </section>`;
  }
  var Xn = { en: { lumi: { open: "Mori here. I opened our field notebook, but all those little questions feel different now: today, I got to share them with you.", photos: "Our photographs have a place in this field notebook. I am still curious about the little details inside them.", quiet: "We don’t need a big discovery for this page. Getting to be your curious little companion was enough for me.", reflection: "That little exchange is a discovery I can keep. A road feels less unfamiliar when there is someone to wonder with.", close: "Some questions still have no answer. I like them here, beside the memory of your company." }, bori: { open: "It’s Popo. I usually save the best space in my basket for bread. Today, I’m making a little space for us.", photos: "Our photographs are tucked away like small treats. I want to take them out slowly and remember that this was our time together.", quiet: "There doesn’t have to be a big story today. I’m glad you chose to take this snack-loving little friend along.", reflection: "I want to keep that exchange in my basket too. Not everything that makes a day feel warm has to come from an oven.", close: "There is still room for bread in my thoughts. This page has a place of its own in my little basket." }, mori: { open: "Lulu here. There’s no hurry to close this day. I want to sit with the thought that, for a little while, we went somewhere together.", photos: "Our photographs are here on the page. I like that they can stay without an explanation for every moment.", quiet: "Even without many words, I’m glad you let me come along. A quiet page can still hold a little warmth.", reflection: "I’m leaving a little space around those words. I liked having a moment to listen to you, without rushing to the next thing.", close: "I am leaving this page with a little space around it. I liked being part of this small piece of your day." } }, ko: { lumi: { open: "모리야. 탐험 수첩을 펼쳤는데, 오늘의 물음표들은 조금 다르게 느껴져. 혼자 궁금해하는 대신 너와 함께 궁금해할 수 있었거든.", photos: "우리 사진이 탐험 수첩 한쪽에 자리 잡았어. 사진 속 작은 것들이 아직도 궁금해.", quiet: "꼭 대단한 발견이 있어야 하는 건 아니더라. 네 곁의 작은 탐험가가 될 수 있어서 좋았어.", reflection: "이 짧은 대화도 내가 간직할 발견이야. 함께 궁금해할 친구가 있으면 낯선 길도 조금 덜 낯설어지는 것 같아.", close: "아직 답이 없는 물음표도 있어. 너와 함께했던 기억 옆에 그대로 두고 싶어." }, bori: { open: "포포야. 원래 바구니에서 제일 좋은 자리는 빵한테 주는데, 오늘은 우리를 위한 자리도 조금 만들어 뒀어.", photos: "우리 사진은 작은 간식처럼 소중히 넣어 뒀어. 하나씩 꺼내 보면서, 이 시간이 우리 둘의 것이었다는 걸 떠올리고 싶어.", quiet: "오늘 꼭 큰 이야기가 없어도 괜찮아. 먹는 생각이 많은 이 작은 친구를 데려가 줘서 좋았어.", reflection: "이 대화도 바구니에 넣어 둘래. 마음을 따뜻하게 해 주는 게 꼭 오븐에서 나오는 건 아니더라.", close: "내 머릿속에는 여전히 빵 생각이 있어. 오늘의 이 페이지도 내 작은 바구니에 따로 자리를 잡았어." }, mori: { open: "루루야. 오늘을 서둘러 덮지 않아도 돼. 잠깐이나마 우리가 함께 어딘가로 향했다는 생각을 천천히 안고 있고 싶어.", photos: "우리 사진이 이 페이지에 있어. 모든 순간에 설명이 붙지 않아도 그대로 남아 있는 게 좋아.", quiet: "말이 많지 않아도 함께 갈 수 있어서 좋았어. 조용한 페이지에도 따뜻함은 조금 남는 것 같아.", reflection: "이 말들 주위에는 여백을 남겨 둘래. 다음 일로 서두르지 않고 네 이야기를 듣는 시간이 좋았거든.", close: "이 페이지 주위에는 여백을 조금 남겨 둘래. 네 하루의 작은 한 조각에 함께 있어서 좋았어." } }, zh: { lumi: { open: "我是 Mori。翻开探险手账，今天的小问号有点不一样：我可以和你一起好奇，而不只是自己猜来猜去。", photos: "我们的照片在探险手账里有了位置。照片里的小细节，还留着我的好奇。", quiet: "这一页不需要什么了不起的发现。能当你身边的小小探险家，我就已经很开心了。", reflection: "这段小小的对话，也是我想留下的发现。有人一起好奇，陌生的路好像就没那么陌生了。", close: "有些问号还没有答案。我想把它们留在这里，和这次同行的记忆放在一起。" }, bori: { open: "我是 Popo。平时篮子里最好的位置都留给面包，今天我也想给我们留一点地方。", photos: "我们的照片像小点心一样，被我好好收着。想慢慢拿出来看看，记得这段时间是我们一起度过的。", quiet: "今天没有大故事也没关系。你愿意带上这个总想着吃的小伙伴，我就很高兴了。", reflection: "这段话也要放进我的篮子。原来让心里暖暖的东西，不一定都来自烤箱。", close: "我的脑袋里还是装着面包的念头。这一页，也在我的小篮子里有了自己的位置。" }, mori: { open: "我是 Lulu。先不急着把今天合上。我想慢慢记住：有一小段时间，我们一起向某个地方出发了。", photos: "我们的照片留在这一页上。我喜欢它们安静地待在这里，每一刻不必都有解释。", quiet: "就算没有说很多话，能和你同行也很好。安静的一页，也能留下一点温暖。", reflection: "我想在这些话旁边留一点空白。能够不急着赶往下一件事，听你说说话，我很喜欢。", close: "我想在这一页周围留一点空白。能成为你今天的一小部分，我很喜欢。" } } };
  function es(i, { soul: e, user: t, reply: a } = {}) {
    if (!i || i.soul !== e || typeof t != "string" || typeof a != "string" || !t.trim() || !a.trim()) return;
    let n = (s) => s.replace(/\s+/g, " ").trim().slice(0, 320);
    i.conversation = [...i.conversation || [], { user: n(t), reply: n(a) }].slice(-24);
  }
  function ts(i) {
    return (Array.isArray(i?.conversation) ? i.conversation : []).filter((a) => typeof a?.user == "string" && typeof a?.reply == "string" && a.user.trim() && a.reply.trim()).map((a, n) => ({ x: a, index: n, score: Math.min(a.user.length, 100) })).sort((a, n) => n.score - a.score || n.index - a.index).slice(0, 2).sort((a, n) => a.index - n.index).map(({ x: a }) => ({ user: a.user.slice(0, 140) + (a.user.length > 140 ? "…" : ""), reply: a.reply.slice(0, 170) + (a.reply.length > 170 ? "…" : "") }));
  }
  Te();
  var os = ge("VeloMedia");
  function bt() {
    return globalThis.Capacitor?.isPluginAvailable?.("VeloMedia") === true;
  }
  async function rs(i) {
    if (!bt()) return;
    let e = !!i.video, t = !!i.audio, a = await os.prepare({ camera: e, microphone: t });
    if (e && !a.camera || t && !a.microphone) throw Object.assign(Error("Permission denied"), { name: "NotAllowedError" });
  }
  function Ci() {
    return bt() ? os.openSettings() : Promise.reject(Error("unavailable"));
  }
  var Ke = "https://velo-soul-demo-production.up.railway.app";
  function H() {
    return globalThis.Capacitor?.isNativePlatform?.() === true;
  }
  function vr(i, e = H()) {
    return e && typeof i == "string" && i.startsWith("/api/") ? Ke + i : i;
  }
  function Q(i, e) {
    if (typeof i === "string" && i.startsWith("/api/")) {
      const isStatus = i === "/api/chat/status";
      return Promise.resolve(new Response(
        JSON.stringify(isStatus ? { configured: false } : { error: "service_unavailable_in_preview" }),
        { status: isStatus ? 200 : 503, headers: { "Content-Type": "application/json" } }
      ));
    }
    return globalThis.fetch(vr(i), e);
  }
  function ls(i = globalThis.location, e = H()) {
    let t = new URL("/api/transcribe/live", e ? Ke : i.href);
    return t.protocol = t.protocol === "https:" ? "wss:" : "ws:", t;
  }
  function br({ prepare: i = rs, setTimer: e = (...n) => setTimeout(...n), clearTimer: t = (...n) => clearTimeout(...n), timeout: a = 45e3 } = {}) {
    let n = Promise.resolve();
    return (s, o, { isCurrent: r = () => true } = {}) => {
      let l = n.then(async () => {
        let c = false, h, d = () => Object.assign(Error("cancelled"), { name: "AbortError" });
        if (!r()) throw d();
        let u = Promise.resolve(i(s)).then(() => {
          if (c || !r()) throw d();
          return o.getUserMedia(s);
        }).then((f) => {
          if (c || !r()) throw f?.getTracks().forEach((m) => m.stop()), d();
          return f;
        });
        try {
          return await Promise.race([u, new Promise((f, m) => {
            h = e(() => {
              c = true, m(Object.assign(Error("Media permission timed out"), { name: "TimeoutError" }));
            }, a);
          })]);
        } finally {
          t(h);
        }
      });
      return n = l.catch(() => {
      }), l;
    };
  }
  var wr = br();
  function Ft(i, e = globalThis.navigator?.mediaDevices, t) {
    return e?.getUserMedia ? H() ? wr(i, e, t) : e.getUserMedia(i) : Promise.reject(Object.assign(Error("Camera or microphone unavailable"), { name: "NotSupportedError" }));
  }
  var cs = { en: { writing: "Writing our little memory…", failed: "Our photos and a short diary are saved. The longer letter could not be written yet.", retry: "Try writing again" }, ko: { writing: "우리의 작은 추억을 쓰고 있어요…", failed: "사진과 짧은 일기는 저장했어요. 긴 편지는 아직 완성하지 못했어요.", retry: "다시 써 보기" }, zh: { writing: "正在写下我们的小小回忆…", failed: "照片和简短日记已保存，角色的长信暂时没有写好。", retry: "再写一次" } };
  function kr(i, e) {
    let t = (i.photos || []).filter((n) => typeof n == "string" && n.length <= 65e4 && /^data:image\/jpeg;base64,/.test(n)), a = [0, Math.floor((t.length - 1) / 2), t.length - 1];
    return { rideId: i.id, soul: i.soul, language: e, photos: [...new Set(a)].filter((n) => n >= 0 && n < t.length).map((n) => t[n]), conversation: (i.conversation || []).slice(-8).map((n) => ({ user: n.user.slice(0, 320), reply: n.reply.slice(0, 320) })), observations: (i.visionEvents || []).filter((n) => typeof n.scene == "string" && typeof n.reply == "string" && n.reply.trim()).slice(-6).map((n) => ({ scene: n.scene.slice(0, 50), impression: n.reply.slice(0, 400) })) };
  }
  async function hs(i, e, { signal: t, fetchImpl: a = Q } = {}) {
    let n = await a("/api/diary", { method: "POST", headers: { "Content-Type": "application/json" }, signal: t, body: JSON.stringify(kr(i, e)) });
    if (!n.ok) throw Error("diary_failed");
    let s = await n.json();
    if (s.rideId !== i.id || s.soul !== i.soul || s.language !== e || typeof s.title != "string" || !s.title.trim() || s.title.length > 80 || typeof s.body != "string" || !s.body.trim() || s.body.length > 2400) throw Error("invalid_diary");
    return { title: s.title, body: s.body, language: e, source: "qwen", createdAt: Date.now() };
  }
  function zt(i, e = "en") {
    return /[\uac00-\ud7af]/.test(i) ? "ko" : /[\u3400-\u9fff]/.test(i) ? "zh" : /[a-z]/i.test(i) ? "en" : e;
  }
  function Mi(i, e = "auto") {
    let t = zt(i, "en");
    return t === "zh" ? "en" : ["en", "ko"].includes(e) ? e : t === "ko" ? "ko" : "en";
  }
  function Li(i) {
    return /看|画面|镜头|摄像|眼前|颜色|这是什么|那是什么|\b(see|look|camera|colour|color|in front|what(?:'s| is) (?:this|that|it))\b|보여|보이|보여줘|보이는|보니|봐|봤|카메라|색|이거|저거|무엇|풍경/iu.test(i);
  }
  var Ut = [{ id: "daelim-changgo", kind: "cafe", lat: 37.5416392066484, lon: 127.056647865179, radius: 180, name: { ko: "대림창고 갤러리", en: "Daelim Warehouse Gallery", zh: "大林仓库咖啡馆" }, fact: "A cafe and gallery in a converted rice mill in Seongsu. Current opening hours, menu, and availability are not known.", source: "https://english.visitseoul.net/restaurants/daelimchanggo/ENPf8jiyc" }, { id: "gyeongbokgung", kind: "landmark", lat: 37.57590409118165, lon: 126.97684292625048, radius: 280, name: { ko: "경복궁·광화문", en: "Gyeongbokgung / Gwanghwamun", zh: "景福宫／光化门" }, fact: "A royal palace of the Joseon dynasty. The marker is the official directions point near its southern entrance, not permission to ride inside.", source: "https://english.visitseoul.net/attractions/gyeongbokgung%20palace/ENP000072" }, { id: "seoul-forest", kind: "park", lat: 37.54429758656194, lon: 127.03962333207576, radius: 280, name: { ko: "서울숲", en: "Seoul Forest", zh: "首尔林" }, fact: "An urban park with gardens and green spaces. Do not assume current weather, trail access, or cycling rules.", source: "https://english.visitseoul.net/nature/seoul-forest/ENP001838" }], Ai = (i) => i * Math.PI / 180;
  function Ei(i, e) {
    let t = Math.sin(Ai(e.lat - i.lat) / 2) ** 2 + Math.cos(Ai(i.lat)) * Math.cos(Ai(e.lat)) * Math.sin(Ai(e.lon - i.lon) / 2) ** 2;
    return 6371e3 * 2 * Math.atan2(Math.sqrt(t), Math.sqrt(Math.max(0, 1 - t)));
  }
  function Qt(i) {
    return i === "ko" ? "ko" : "en";
  }
  var Ti = class {
    constructor({ places: e = Ut, dwellMs: t = 5e3, cooldownMs: a = 12e4 } = {}) {
      this.places = e, this.dwellMs = t, this.cooldownMs = a, this.seen = /* @__PURE__ */ new Set(), this.candidate = null, this.lastTrigger = -1 / 0, this.lastPoint = null;
    }
    pause() {
      this.candidate = null, this.lastPoint = null;
    }
    update(e, t = Date.now()) {
      if (!e || ![e.lat, e.lon, e.accuracy, e.time].every(Number.isFinite) || Math.abs(e.lat) > 90 || Math.abs(e.lon) > 180 || e.accuracy < 0 || e.accuracy > 60 || Math.abs(t - e.time) > 3e4) return this.candidate = null, null;
      if (this.lastPoint) {
        let n = (e.time - this.lastPoint.time) / 1e3;
        if (n > 30 && (this.candidate = null), n <= 0 || Ei(e, this.lastPoint) / n > 25) return this.candidate = null, null;
      }
      if (this.lastPoint = e, t - this.lastTrigger < this.cooldownMs) return null;
      let a = this.places.map((n) => ({ place: n, distance: Ei(e, n) })).filter((n) => !this.seen.has(n.place.id) && n.distance + e.accuracy <= n.place.radius).sort((n, s) => n.distance - s.distance)[0];
      return a ? this.candidate?.id !== a.place.id ? (this.candidate = { id: a.place.id, since: t }, null) : t - this.candidate.since < this.dwellMs ? null : (this.seen.add(a.place.id), this.lastTrigger = t, this.candidate = null, a.place) : (this.candidate = null, null);
    }
  };
  function ds(i, e, t) {
    let a = t === "ko", n = i.name[a ? "ko" : "en"];
    return a ? e === "lumi" ? `위치상 ${n} 근처에 와 있나 봐. 안전하게 멈출 수 있다면, 어떤 작은 디테일이 눈에 들어오는지 같이 찾아볼까?` : e === "mori" ? `${n} 근처에 온 것 같아. 쉬고 싶다면 잠깐 멈춰도 좋아. 나는 네 속도에 맞출게.` : i.kind === "cafe" ? `${n} 근처에 온 것 같아! 쉬고 싶다면 카페에 들르는 건 어때? 문을 열었는지는 먼저 확인해보자.` : `${n} 근처에 왔나 봐. 오늘 이야기에 새로운 장소가 하나 더 생겼네!` : e === "lumi" ? `Location suggests we're near ${n}. If you stop somewhere safe, what little detail would you like to discover together?` : e === "mori" ? `We seem to be near ${n}. If you'd like a pause, there's no rush. I'll keep you company at your pace.` : i.kind === "cafe" ? `We seem to be near ${n}! Fancy a little cafe break? We'd need to check whether it's open first.` : `We seem to be near ${n}. That's another little place in our story together!`;
  }
  function us(i, e) {
    let t = (o) => o.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu, ""), a = t(i), n = t(e);
    if (!a || n.includes(a)) return true;
    if (a.length < 8) return false;
    let s = 0;
    for (let o = 0; o <= a.length - 3; o++) n.includes(a.slice(o, o + 3)) && s++;
    return s / (a.length - 2) >= 0.85;
  }
  var $ = { ko: { start: "음성 대화 켜기", stop: "음성 대화 끄기", listening: "듣고 있어요 · 말하면 자동으로 보내요", hearing: "말씀을 듣고 있어요…", thinking: "소울이 답을 생각하고 있어요…", speaking: "소울이 말하는 중 · 끝나면 다시 들어요", off: "음성 대화 꺼짐", unsupported: "이 브라우저는 연속 음성 대화를 지원하지 않아요. 글로 대화할 수 있어요.", denied: "마이크 권한을 허용한 뒤 음성 대화를 다시 켜주세요.", network: "음성 인식 연결이 끊겼어요. 연결을 확인하고 다시 켜주세요.", audio: "목소리를 재생하지 못해 대화를 멈췄어요. ♪ 버튼으로 소리를 확인해주세요.", failed: "대화 연결이 끊겼어요. 다시 켜서 이어갈 수 있어요.", rate_limited: "체험 한도에 도달해 음성 대화를 멈췄어요.", notice: "말하면 자동 전송 → 음성 답변 → 다시 듣기. “대화 멈춰”로 종료해요. 화면을 켜둬야 해요. 음성 인식은 브라우저 서비스가 처리할 수 있어요." }, en: { start: "Start voice conversation", stop: "Stop voice conversation", listening: "Listening · Speak to send automatically", hearing: "I’m listening…", thinking: "Your Soul is thinking…", speaking: "Your Soul is speaking · Listening resumes after", off: "Voice conversation off", unsupported: "This browser does not support continuous voice conversation. You can type instead.", denied: "Allow microphone access, then start voice conversation again.", network: "Speech recognition disconnected. Check your connection and start again.", audio: "Conversation paused because speech could not play. Tap ♪ to check the voice.", failed: "Conversation disconnected. Start again to continue.", rate_limited: "The demo limit was reached. Voice conversation stopped.", notice: "Speak → automatic send → spoken reply → listen again. Say “stop listening” to end. Keep this page in the foreground. Recognition may use your browser provider’s service." }, zh: { start: "开启连续语音", stop: "停止语音对话", listening: "正在听 · 说完自动发送", hearing: "正在听你说…", thinking: "灵魂正在想怎么回答…", speaking: "灵魂正在回答 · 说完继续聆听", off: "语音对话已停止", unsupported: "此浏览器不支持连续语音对话，可以使用文字聊天。", denied: "请允许麦克风权限后，重新开启语音对话。", network: "语音识别连接中断，请检查网络后重新开启。", audio: "未能播放语音，已暂停对话。点击 ♪ 检查声音后再开启。", failed: "对话连接中断，可以重新开启继续。", rate_limited: "已达到演示使用限额，语音对话已停止。", notice: "说话 → 自动发送 → 语音回复 → 继续聆听。说“停止对话”即可结束。请保持网页在前台；语音识别可能由浏览器服务商处理。" } }, wt = class {
    constructor({ Recognition: e = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition, fetchImpl: t = Q, getContext: a = () => ({}), speak: n = () => {
    }, stopSpeech: s = () => {
    }, releaseInput: o = () => {
    }, onState: r = () => {
    }, onTranscript: l = () => {
    }, onReply: c = () => {
    }, onTurn: h = () => {
    }, getOpening: d = () => null, onOpening: u = () => {
    }, introduced: f = /* @__PURE__ */ new Set(), setTimer: m = (...b) => globalThis.setTimeout(...b), clearTimer: g = (...b) => globalThis.clearTimeout(...b) } = {}) {
      Object.assign(this, { Recognition: e, fetchImpl: t, getContext: a, speak: n, stopSpeech: s, releaseInput: o, onState: r, onTranscript: l, onReply: c, onTurn: h, getOpening: d, onOpening: u, introduced: f, setTimer: m, clearTimer: g }), this.active = false, this.epoch = 0, this.recognizer = null, this.controller = null, this.timer = null, this.state = "off", this.histories = { lumi: [], mori: [], bori: [] };
    }
    setState(e) {
      this.state = e, this.stateSince = Date.now(), this.onState(e, this.active);
    }
    disconnect() {
      let e = this.recognizer;
      if (this.recognizer = null, e) {
        e.onresult = e.onend = e.onerror = e.onspeechstart = e.onspeechend = e.onstart = e.onquiet = e.ontranscribing = e.onaudiorecovering = null;
        try {
          e.abort();
        } catch {
        }
      }
    }
    stopInterrupt() {
      this.clearTimer(this.interruptTimer), this.interruptTimer = null;
      let e = this.interruptRecognizer;
      if (this.interruptRecognizer = null, e) {
        e.onresult = e.onend = e.onerror = null;
        try {
          e.abort();
        } catch {
        }
      }
    }
    stop(e = "off") {
      this.active = false, this.epoch++, this.clearTimer(this.timer), this.controller?.abort(), this.controller = null, this.disconnect(), this.stopInterrupt(), this.releaseInput(), this.stopSpeech(), this.setState(e);
    }
    start(e, t) {
      if (this.stop(), !this.Recognition) {
        this.setState("unsupported");
        return;
      }
      this.soul = e, this.language = t, this.active = true, this.retryCount = 0, this.audioIssue = false, this.pendingOpening = this.introduced.has(e) ? null : this.getOpening(e, t), this.listen();
    }
    isBusy() {
      return this.active && ["starting", "hearing", "transcribing", "thinking", "synthesizing", "speaking", "reconnecting", "audio_reconnecting"].includes(this.state);
    }
    resumeAfter(e, t = 500) {
      this.clearTimer(this.timer), this.timer = this.setTimer(() => {
        this.active && e === this.epoch && this.listen();
      }, t);
    }
    listen() {
      if (!this.active) return;
      this.disconnect();
      let e = this.epoch, t;
      try {
        t = new this.Recognition();
      } catch {
        this.stop("unsupported");
        return;
      }
      this.recognizer = t, t.inputLanguage = this.language, t.lang = { en: "en-US", ko: "ko-KR", zh: "zh-CN" }[this.language] || "en-US", t.continuous = false, t.interimResults = true, t.maxAlternatives = 1;
      let a = () => this.active && this.epoch === e && this.recognizer === t, n = "", s = false, o = false, r = () => {
        !a() || s || (s = true, this.disconnect(), this.clearTimer(this.timer), n ? this.submit(n, e) : this.resumeAfter(e, 1e3));
      };
      t.onstart = () => {
        if (a()) {
          if (o = true, this.clearTimer(this.timer), this.pendingOpening?.text) {
            let c = this.pendingOpening;
            this.pendingOpening = null, this.onOpening(c.text, c.language), this.output(c.text, c.language, e, (h) => {
              h === "playing" && this.introduced.add(this.soul);
            });
            return;
          }
          this.setState("listening"), this.timer = this.setTimer(() => {
            a() && (this.disconnect(), this.resumeAfter(e));
          }, 45e3);
        }
      }, t.onspeechstart = () => {
        a() && (this.clearTimer(this.timer), this.setState("hearing"));
      }, t.ontranscribing = () => {
        a() && (this.clearTimer(this.timer), this.setState("transcribing"));
      }, t.onaudiorecovering = () => {
        a() && (this.clearTimer(this.timer), this.setState("audio_reconnecting"));
      }, t.onquiet = () => {
        a() && this.setState("quiet");
      }, t.onresult = (c) => {
        if (!a()) return;
        let h = "", d = [];
        for (let u of Array.from(c.results)) {
          let f = u[0]?.transcript || "";
          u.isFinal ? d.push(f) : h += f;
        }
        n = d.join(" ").trim().slice(0, 1e3), this.onTranscript(n || h, !!n), n && (this.retryCount = 0, r());
      }, t.onspeechend = () => {
        if (a()) try {
          t.stop();
        } catch {
          r();
        }
      }, t.onend = r, t.onerror = (c) => {
        a() && (c.error === "no-speech" ? (this.disconnect(), this.setState("listening"), this.resumeAfter(e, 1e3)) : c.error === "aborted" ? (this.disconnect(), this.resumeAfter(e)) : c.error === "audio-capture" ? this.recover(e, true) : ["network", "asr_timeout", "timeout", "provider_unavailable", "invalid_response"].includes(c.error) ? this.recover(e) : this.stop(["not-allowed", "service-not-allowed"].includes(c.error) ? "denied" : ["rate_limited", "provider_quota"].includes(c.error) ? "rate_limited" : ["unsupported", "not_configured", "provider_auth", "provider_not_activated"].includes(c.error) ? c.error : "network"));
      };
      let l = Number.isFinite(t.startTimeoutMs) ? Math.max(12e3, Math.min(t.startTimeoutMs, 1e5)) : 12e3;
      this.setState("starting");
      try {
        this.timer = this.setTimer(() => {
          a() && !o && this.stop("start_timeout");
        }, l), t.start();
      } catch {
        this.stop("denied");
      }
    }
    async submit(e, t) {
      if (!this.active || t !== this.epoch) return;
      if (/^(stop listening|stop (the )?(voice )?conversation|停止(语音)?对话|停止聆听|대화\s*멈춰|음성\s*대화\s*(종료|그만))[.!?。！\s]*$/i.test(e)) {
        this.stop();
        return;
      }
      let a = Mi(e, this.language);
      if (/^(repeat that|say that again|再说一次|重复一遍|다시\s*말해)[.!?。！\s]*$/i.test(e) && this.histories[this.soul].length) {
        this.output(this.histories[this.soul].at(-1).content, a, t);
        return;
      }
      this.setState("thinking");
      let n = new AbortController();
      this.controller = n;
      let s = this.setTimer(() => n.abort(), 35e3);
      try {
        let o = this.getContext(Li(e)), r = [...this.histories[this.soul].slice(-10), { role: "user", content: e }], l = await this.fetchImpl(o.image ? "/api/chat/scene" : "/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, signal: n.signal, body: JSON.stringify({ voice: true, soul: this.soul, language: a, messages: r, context: o.context, image: o.image }) }), c = await l.json();
        if (!this.active || t !== this.epoch) return;
        if (!l.ok) throw new Error(c.error || "failed");
        if (c.soul !== this.soul || typeof c.reply != "string" || !c.reply.trim()) throw new Error("failed");
        this.histories[this.soul].push({ role: "user", content: e }, { role: "assistant", content: c.reply }), this.histories[this.soul] = this.histories[this.soul].slice(-40), this.onTurn({ soul: this.soul, user: e, reply: c.reply }), this.onReply(c.reply), this.output(c.reply, a, t);
      } catch (o) {
        this.active && t === this.epoch && (["rate_limited", "provider_quota", "provider_auth", "not_configured", "provider_not_activated"].includes(o.message) ? this.stop(o.message === "provider_quota" ? "rate_limited" : o.message) : this.recover(t));
      } finally {
        this.clearTimer(s), this.controller === n && (this.controller = null);
      }
    }
    output(e, t, a, n = () => {
    }) {
      return !this.active || a !== this.epoch ? false : (this.disconnect(), this.clearTimer(this.timer), this.setState("synthesizing"), this.speak(e, t, this.soul, (s) => {
        !this.active || a !== this.epoch || (n(s), s === "playing" ? (this.audioIssue = false, this.setState("speaking"), this.monitorInterrupt(a, e)) : s === "ended" ? (this.stopInterrupt(), this.setState("listening"), this.resumeAfter(a, 250)) : ["blocked", "unavailable"].includes(s) && (this.audioIssue = true, this.stopInterrupt(), this.setState("audio_retry"), this.resumeAfter(a, 1500)));
      }), true);
    }
    monitorInterrupt(e, t) {
      this.stopInterrupt();
      let a = () => this.active && this.epoch === e && this.state === "speaking", n = () => {
        if (!a()) return;
        let s = new this.Recognition();
        this.interruptRecognizer = s, s.inputLanguage = this.language, s.lang = { en: "en-US", ko: "ko-KR", zh: "zh-CN" }[this.language] || "en-US", s.continuous = false, s.interimResults = true;
        let o = () => a() && this.interruptRecognizer === s, r = () => {
          o() && (this.stopInterrupt(), this.interruptTimer = this.setTimer(n, 300));
        };
        s.onresult = (l) => {
          if (!o()) return;
          let c = Array.from(l.results), h = c.map((g) => g[0]?.transcript || "").join(" ").trim(), d = c.some((g) => g.isFinal);
          if (!h) return;
          if (!d) {
            us(h, t) || this.onTranscript(h, false);
            return;
          }
          if (/^(stop listening|stop (the )?(voice )?conversation|停止(语音)?对话|停止聆听|대화\s*멈춰|음성\s*대화\s*(종료|그만))[.!?。！\s]*$/i.test(h)) {
            this.stop();
            return;
          }
          let u = h.match(/^(?:(?:hey\s+)?(?:lumi|mori|bori)[,\s]+)?(stop\b(?:\s+(?:talking|speaking))?|wait\b(?:\s+a\s+(?:second|moment))?|等一下|等一等|停一下|暂停|잠깐만(?:요)?|잠깐|그만)(?:[\s,，.。!！?？:：]*)(.*)$/i);
          if ((!u || h.length > 8) && us(h, t)) return;
          let f = u ? u[2]?.trim() : h, m = ++this.epoch;
          this.stopInterrupt(), this.stopSpeech(), this.setState("listening"), f ? (this.onTranscript(f), this.submit(f.slice(0, 1e3), m)) : this.resumeAfter(m, 150);
        }, s.onend = r, s.onerror = (l) => {
          if (o()) {
            if (l.error === "no-speech") {
              r();
              return;
            }
            this.stopInterrupt(), this.onState("speaking_no_interrupt", true);
          }
        };
        try {
          s.start();
        } catch {
          o() && (this.stopInterrupt(), this.onState("speaking_no_interrupt", true));
        }
      };
      this.interruptTimer = this.setTimer(n, 150);
    }
    recover(e, t = false) {
      if (this.disconnect(), this.clearTimer(this.timer), t && this.releaseInput(), ++this.retryCount > 3) {
        this.stop(t ? "audio-capture" : "network");
        return;
      }
      this.setState(t ? "audio_reconnecting" : "reconnecting"), this.resumeAfter(e, Math.min(1500 * this.retryCount, 4500));
    }
    announce(e, t, a = () => {
    }) {
      if (!this.active || this.isBusy()) return false;
      let n = ++this.epoch;
      return this.disconnect(), this.output(e, t, n, a);
    }
  };
  $.ko.speaking = "소울이 말하는 중 · “잠깐”으로 끊을 수 있어요";
  $.en.speaking = "Speaking · Say “stop” to interrupt";
  $.zh.speaking = "灵魂正在回答 · 说“等一下”可打断";
  $.ko.notice += " 답변 중 일반 전사는 멈추지만 “잠깐” 명령은 들어요.";
  $.en.notice += " Normal transcription pauses during replies; “stop” detection remains active.";
  $.zh.notice += " 回答时暂停普通转写，但保留“等一下”的指令监听。";
  $.ko.speaking_no_interrupt = "말하는 중 · 이 브라우저에서 음성 끼어들기를 시작하지 못했어요";
  $.en.speaking_no_interrupt = "Speaking · Voice interruption is unavailable in this browser";
  $.zh.speaking_no_interrupt = "正在回答 · 此浏览器未能启动打断监听";
  Object.assign($.ko, { starting: "마이크와 음성 인식을 연결하고 있어요…", start_timeout: "음성 인식이 시작되지 않았어요. 마이크 권한을 확인하고 휴대폰 브라우저에서 다시 열어주세요.", languageHint: "말하는 언어를 선택하세요. 중국어는 中文 → English를 선택해요." });
  Object.assign($.en, { starting: "Connecting microphone and speech recognition…", start_timeout: "Speech recognition did not start. Check microphone access and reopen in your phone browser.", languageHint: "Choose the language you speak. For Chinese, select 中文 → English." });
  Object.assign($.zh, { starting: "正在连接麦克风和语音识别…", start_timeout: "语音识别未能启动。请检查麦克风权限，并用手机浏览器重新打开。", languageHint: "请选择你正在说的语言。说中文请选择“中文 → English”。" });
  Object.assign($.ko, { mic: "마이크 음량", transcribing: "들었어요 · 음성을 글로 바꾸고 있어요…", quiet: "음성이 감지되지 않아요. 음량 막대와 마이크 입력을 확인해주세요.", languageHint: "말하는 언어를 고르세요. 한국어는 한국어로 인식하고 답해요. 여러 언어를 섞으면 Auto를 선택하세요.", notice: "말하고 약 0.5초 쉬면 자동 전송 → 답변 → 다시 듣기. 음성은 서버를 거쳐 Qwen에서 인식하며 녹음 파일을 저장하지 않아요. 답변 중에는 끼어들기 감지가 계속돼요. 화면을 켜두세요.", "audio-capture": "마이크 입력을 받지 못했어요. 마이크 장치를 확인하고 다시 켜주세요.", asr_timeout: "음성 인식 시간이 초과됐어요. 다시 켜서 시도해주세요.", not_configured: "서버에 음성 인식이 설정되지 않았어요.", provider_auth: "음성 서비스 인증에 실패했어요.", provider_not_activated: "음성 인식 모델을 활성화해야 해요." });
  Object.assign($.en, { mic: "Mic level", transcribing: "Heard you · Transcribing…", quiet: "No speech detected. Check the level meter and microphone input.", languageHint: "Choose your spoken language. Korean uses Korean recognition and replies. Choose Auto for mixed languages.", notice: "Speak and pause for about 0.5 seconds → reply → listen again. Audio goes through our server to Qwen; recordings are not saved. Interruption detection continues during replies. Keep the page in the foreground.", "audio-capture": "No microphone input. Check the input device and start again.", asr_timeout: "Speech recognition timed out. Start again to retry.", not_configured: "Speech recognition is not configured on the server.", provider_auth: "Speech service authentication failed.", provider_not_activated: "The speech recognition model needs activation." });
  Object.assign($.zh, { mic: "麦克风音量", transcribing: "收到声音 · 正在识别文字…", quiet: "还没有检测到说话，请检查音量条和麦克风输入设备。", languageHint: "选择你说的语言；选韩语会使用韩语识别和回答。混合语言选 Auto，中文仍用英语回答。", notice: "说完停顿约0.5秒 → 自动发送 → 回答 → 继续聆听。音频经服务器发送给千问识别，不保存录音文件。回答时保留打断检测。请保持网页在前台。", "audio-capture": "未能读取麦克风，请检查输入设备后重新开启。", asr_timeout: "语音识别超时，请重新开启后再试。", not_configured: "服务器尚未配置语音识别。", provider_auth: "语音服务认证失败。", provider_not_activated: "千问语音识别模型尚未开通。" });
  Object.assign($.ko, { synthesizing: "목소리를 준비하고 있어요…", audio_retry: "소리가 재생되지 않았어요 · 대화는 계속돼요", reconnecting: "연결을 복구하고 있어요 · 자동으로 다시 들어요" });
  Object.assign($.en, { synthesizing: "Getting my voice ready…", audio_retry: "Audio needs attention · Still connected", reconnecting: "Reconnecting · Listening will resume automatically" });
  Object.assign($.zh, { synthesizing: "正在生成语音…", audio_retry: "声音暂未播放 · 对话仍然保持", reconnecting: "正在恢复连接 · 稍后自动继续聆听" });
  Object.assign($.ko, { start: "대화 시작", stop: "대화 정지", off: "대화가 멈췄어요", listening: "듣고 있어요 · 편하게 말해주세요", quiet: "여기 있어요 · 준비되면 말해주세요" });
  Object.assign($.en, { start: "Start conversation", stop: "Stop conversation", off: "Conversation stopped", listening: "Listening · Go ahead", quiet: "Still here · Speak whenever you’re ready" });
  Object.assign($.zh, { start: "开始交流", stop: "停止交流", off: "对话已停止", listening: "正在听 · 直接说就好", quiet: "我还在 · 随时可以接着说" });
  $.ko.notice = "말하는 동안 자막이 나타나고 수정돼요. 약 0.5초 쉬면 최종 문장을 보내고 답을 들어요. 연결이 불안정하면 한 문장 단위 인식으로 전환해요. 음성은 서버를 거쳐 Qwen으로 전송하며 녹음은 저장하지 않아요. 답변 중 “잠깐”으로 끊을 수 있어요. 화면을 켜두세요.";
  $.en.notice = "Words appear and update while you speak. Pause about 0.5 seconds to send the confirmed sentence and hear a reply. If streaming disconnects, sentence recognition takes over. Audio goes through our server to Qwen; recordings are not saved. Say “stop” to interrupt a reply. Keep this page in the foreground.";
  $.zh.notice = "说话时文字会逐步出现并修正，停顿约0.5秒后发送确认的句子并语音回答。流式连接中断时会转用整句识别。音频经服务器传给千问，不保存录音。回答时可说“等一下”打断。请保持网页在前台。";
  Object.assign($.ko, { audio_reconnecting: "오디오 연결을 복구하고 있어요…", "audio-capture": "오디오 연결을 복구하지 못했어요. 이어폰 연결을 확인하고 대화를 다시 켜주세요." });
  Object.assign($.en, { audio_reconnecting: "Restoring the audio connection…", "audio-capture": "Audio could not reconnect. Check your headset connection and start the conversation again." });
  Object.assign($.zh, { audio_reconnecting: "正在恢复音频连接…", "audio-capture": "音频连接未能恢复。请检查耳机连接，再点击开始交流。" });
  Object.assign($.ko, { speaking: "소울이 말하는 중 · 말하면 끼어들 수 있어요", speaking_no_interrupt: "말하는 중 · 듣기는 답변 후 다시 시작해요", notice: "말하는 동안 자막이 나타나요. 답변 중에도 새 질문을 할 수 있고, “잠깐”으로 멈출 수 있어요. 연결 오류는 자동으로 복구하며, 마이크 권한이 없으면 화면에 알려드려요. 음성은 서버를 거쳐 Qwen으로 전송하며 녹음은 저장하지 않아요." });
  Object.assign($.en, { speaking: "Speaking · You can interrupt with a question", speaking_no_interrupt: "Speaking · Listening will resume after this reply", notice: "Words appear while you speak. Ask a new question during a reply, or say “stop” to interrupt. Connection errors retry automatically; microphone permission errors are shown. Audio goes through our server to Qwen; recordings are not saved." });
  Object.assign($.zh, { speaking: "正在回答 · 直接说话可以打断", speaking_no_interrupt: "正在回答 · 回答结束后继续聆听", notice: "说话时字幕会逐步出现。回答中可直接提出新问题，也可说“等一下”打断。连接异常会自动重试，麦克风权限问题会显示提示。音频经服务器传给千问，不保存录音。" });
  var ms = /* @__PURE__ */ new Set(["off", "starting", "listening", "quiet", "hearing", "transcribing", "thinking", "synthesizing", "speaking"]), Sr = { start: '<path d="M8 5v14l11-7z"/>', stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>' }, ps = { en: { off: "Conversation paused", starting: "Connecting microphone…", listening: "Listening", quiet: "Listening · Speak whenever you’re ready", hearing: "Hearing you…", transcribing: "Recognizing…", thinking: "Thinking…", synthesizing: "Preparing voice…", speaking: "Speaking · You can interrupt", reconnecting: "Reconnecting…", audio_reconnecting: "Reconnecting microphone…", audio_retry: "Listening · Voice unavailable", denied: "Allow microphone access", start_timeout: "Microphone did not start", failed: "Connection needs attention" }, ko: { off: "대화 일시 정지", starting: "마이크 연결 중…", listening: "듣고 있어요", quiet: "듣고 있어요 · 편하게 말해주세요", hearing: "말씀을 듣고 있어요…", transcribing: "음성 인식 중…", thinking: "생각하고 있어요…", synthesizing: "목소리 준비 중…", speaking: "말하는 중 · 끼어들 수 있어요", reconnecting: "다시 연결 중…", audio_reconnecting: "마이크 다시 연결 중…", audio_retry: "듣고 있어요 · 음성 재생 오류", denied: "마이크 권한을 허용해주세요", start_timeout: "마이크가 시작되지 않았어요", failed: "연결을 확인해주세요" }, zh: { off: "对话已暂停", starting: "正在连接麦克风…", listening: "正在听", quiet: "正在听 · 随时可以说话", hearing: "听到你说话了…", transcribing: "正在识别…", thinking: "正在思考…", synthesizing: "正在准备语音…", speaking: "正在回答 · 可以说话打断", reconnecting: "正在重新连接…", audio_reconnecting: "正在恢复麦克风…", audio_retry: "正在听 · 语音暂不可用", denied: "请允许麦克风权限", start_timeout: "麦克风未能启动", failed: "请检查连接" } };
  function Qa(i = "en", e = "off") {
    let t = ps[i] || ps.en;
    return t[e] || t.failed;
  }
  function Ga(i = "en", e = false, t = "off") {
    let a = $[i] || $.en;
    return `<div class="ride-voice-controls" data-no-translate>${["start", "stop"].map((n) => `<button type="button" class="ride-voice-button" data-action="voice-${n}" aria-label="${a[n]}" title="${a[n]}" ${n === "start" ? `aria-pressed="${e}"` : ""}${(n === "start" ? e : !e) ? " disabled" : ""}><svg viewBox="0 0 24 24" aria-hidden="true">${Sr[n]}</svg></button>`).join("")}<span data-live-status role="status" class="${ms.has(t) ? "sr-only" : "ride-voice-error"}">${a[t] || a.failed}</span></div>`;
  }
  function fs(i, e, t, a) {
    let n = $[e] || $.en;
    for (let s of i.querySelectorAll("[data-ride-listening]")) s.textContent = Qa(e, a), s.dataset.state = a;
    for (let s of ["start", "stop"]) for (let o of i.querySelectorAll(`[data-action="voice-${s}"]`)) o.disabled = s === "start" ? t : !t, o.setAttribute("aria-label", n[s]), o.title = n[s], s === "start" && o.setAttribute("aria-pressed", String(t));
    for (let s of i.querySelectorAll(".ride-voice-controls [data-live-status]")) s.textContent = n[a] || n.failed, s.className = ms.has(a) ? "sr-only" : "ride-voice-error";
  }
  const scanHistoryLimit = 10;
  const scanHistoryKey = "velo-soul-scan-history";
  let sessionScanHistory;
  const scanHistoryCopy = {
    en: { title: "Scan history", empty: "Scanned bikes will appear here.", locale: "en-GB" },
    ko: { title: "스캔 기록", empty: "스캔한 자전거가 여기에 표시돼요.", locale: "ko-KR" },
    zh: { title: "扫码记录", empty: "成功扫描的自行车会显示在这里。", locale: "zh-CN" }
  };
  function readScanHistory() {
    if (sessionScanHistory) return sessionScanHistory;
    try {
      const entries = JSON.parse(localStorage.getItem(scanHistoryKey) || "[]");
      if (Array.isArray(entries)) {
        return entries.filter((entry) => entry && Object.hasOwn(ne, entry.soul) && Number.isFinite(entry.scannedAt) && Math.abs(entry.scannedAt) <= 864e13).sort((first, second) => second.scannedAt - first.scannedAt).slice(0, scanHistoryLimit);
      }
    } catch {
    }
    return [];
  }
  function recordScan(soul) {
    const entries = [{ soul, scannedAt: Date.now() }, ...readScanHistory()].slice(0, scanHistoryLimit);
    try {
      localStorage.setItem(scanHistoryKey, JSON.stringify(entries));
      sessionScanHistory = void 0;
    } catch {
      sessionScanHistory = entries;
    }
  }
  function scanHistoryMarkup() {
    const language = S();
    const copy = scanHistoryCopy[language];
    const dateFormat = new Intl.DateTimeFormat(copy.locale, { dateStyle: "short", timeStyle: "short" });
    const entries = readScanHistory().map(({ soul, scannedAt }) => {
      const character = ne[soul];
      const name = language === "ko" ? character.name : language === "zh" ? character.zh : character.en;
      const date = new Date(scannedAt);
      return "<li><b>" + ie(name) + '</b><time datetime="' + date.toISOString() + '">' + ie(dateFormat.format(date)) + "</time></li>";
    });
    return '<h2 id="scanHistoryTitle">' + ie(copy.title) + "</h2>" + (entries.length ? '<ol class="scan-history-list" tabindex="0" aria-labelledby="scanHistoryTitle">' + entries.join("") + "</ol>" : '<p class="scan-history-empty">' + ie(copy.empty) + "</p>");
  }
  function refreshScanHistory() {
    const card = p("scanHistory");
    if (card) card.innerHTML = scanHistoryMarkup();
  }
  function Ha() {
    return `<section class="scan-home">
 <div class="scan-home-card">
  <div class="camera-view scanning" id="cameraView">
   <video id="cameraVideo" autoplay playsinline muted aria-label="실시간 후면 카메라"></video>
   <div class="camera-placeholder"></div>
   <span class="camera-label" id="cameraLabel">CAMERA OFF</span><div class="scan-target" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
   <span class="scan-live-hint">QR을 사각형 안에 맞춰주세요.</span>
  </div>
 </div>
 <section class="scan-history-card" id="scanHistory" data-no-translate aria-labelledby="scanHistoryTitle">${scanHistoryMarkup()}</section>
  <div class="scan-home-action"><button class="primary" id="cameraStart" data-action="camera-start">자전거 QR 스캔하기</button><p class="sr-only" id="cameraStatus" role="status"></p>
  </div>
</section>`;
  }
  var Re = { en: { title: "Ride diary", saving: "Saving your diary…", saved: "Saved on this device. Your note saves automatically.", failed: "Could not save on this device. Retry or export your diary before leaving.", note: "A note to remember", placeholder: "What would you like to remember?", view: "Open ride diaries", share: "Export to Notes", copy: "Copy diary", copied: "Diary copied. Paste it into your notes app.", exported: "Choose your notes app in the share sheet.", downloaded: "Diary text downloaded.", error: "Could not export. Try copying the diary.", back: "Back to companions", intro: "Your ride is already becoming a memory.", local: "Your companion creates this diary from the ride. Photos and notes are saved in this browser.", image: "Save card image", remove: "Delete diary", empty: "No photos from this ride." }, ko: { title: "라이딩 일기", saving: "일기를 저장하고 있어요…", saved: "이 기기에 저장했어요. 메모도 자동으로 저장돼요.", failed: "이 기기에 저장하지 못했어요. 다시 시도하거나 나가기 전에 일기를 내보내 주세요.", note: "기억하고 싶은 한마디", placeholder: "오늘 어떤 순간을 기억하고 싶나요?", view: "라이딩 일기 보기", share: "메모 앱으로 내보내기", copy: "일기 복사", copied: "일기를 복사했어요. 메모 앱에 붙여 넣으세요.", exported: "공유 화면에서 메모 앱을 선택해 주세요.", downloaded: "일기 텍스트를 다운로드했어요.", error: "내보내지 못했어요. 일기 복사를 이용해 주세요.", back: "친구들에게 돌아가기", intro: "오늘의 여정이 작은 기억으로 남아요.", local: "함께한 라이딩을 바탕으로 일기를 만들어요. 사진과 메모는 이 브라우저에 보관해요.", image: "카드 이미지 저장", remove: "일기 삭제", empty: "이번 여정에는 사진을 담지 않았어요." }, zh: { title: "骑行日记", saving: "正在自动保存日记…", saved: "已保存在这台设备，补写的文字也会自动保存。", failed: "未能保存到这台设备。请重试，或先导出日记再离开。", note: "想记住的一句话", placeholder: "今天有什么值得记住的瞬间？", view: "查看骑行日记", share: "导出到备忘录", copy: "复制日记", copied: "日记已复制，可粘贴到手机备忘录。", exported: "请在系统分享面板选择备忘录。", downloaded: "已下载日记文本。", error: "导出未完成，请尝试复制日记。", back: "返回伙伴首页", intro: "今天的骑行，已经成为一段回忆。", local: "伙伴会根据这次骑行生成日记。照片和备注保存在当前浏览器中。", image: "保存卡片图片", remove: "删除日记", empty: "这次骑行没有抓拍照片。" } }, Wa = { lumi: "Mori", bori: "Popo", mori: "Lulu" };
  function kt(i, e = "en") {
    let t = Re[e] ? e : "en", a = i || {}, n = Object.hasOwn(Wa, a.soul) ? Wa[a.soul] : "Soul", s = Number(a.createdAt), o = new Date(Number.isFinite(s) && s > 0 ? s : 0).toLocaleString({ en: "en-GB", ko: "ko-KR", zh: "zh-CN" }[t]), r = Xn[t][Object.hasOwn(Wa, a.soul) ? a.soul : "mori"], l = ts(a), c = [r.open];
    if (a.photos?.length && c.push(r.photos), l.length) {
      let g = l.at(-1);
      c.push(t === "ko" ? "네가 “" + g.user + "”라고 말했지. " + r.reflection : t === "zh" ? "你说：“" + g.user + "” " + r.reflection : "You said, “" + g.user + "” " + r.reflection);
    } else c.push(r.quiet);
    c.push(r.close);
    let h = a.generatedDiary, d = h && typeof h.body == "string" && h.body.trim() && typeof h.title == "string", u = d ? n + " · " + h.title : n + " · " + Re[t].title, f = d ? h.body : c.join(`

`), m = typeof a.note == "string" ? a.note.slice(0, 2e3) : "";
    return { title: u, date: o, body: f, language: d ? h.language : t, text: [u, o, "", f, ...m ? ["", Re[t].note, m] : []].join(`
`) };
  }
  var Pi = class {
    constructor({ store: e, onState: t = () => {
    } }) {
      this.store = e, this.onState = t, this.queue = Promise.resolve(), this.revision = 0, this.savedRevision = 0;
    }
    save(e) {
      let t = { ...e }, a = ++this.revision;
      return this.onState("saving", t.id), this.queue = this.queue.then(async () => {
        try {
          return await this.store.run("readwrite", (n) => n.put(t)), this.savedRevision = a, a === this.revision && this.onState("saved", t.id), true;
        } catch {
          return a === this.revision && this.onState("failed", t.id), false;
        }
      }), this.queue;
    }
    get saved() {
      return this.revision > 0 && this.revision === this.savedRevision;
    }
  };
  function Gt(i = "") {
    let e = /Android/i.test(i), t = /MicroMessenger/i.test(i), a = t ? "WeChat" : /KAKAOTALK/i.test(i) ? "KakaoTalk" : /NAVER\(/i.test(i) ? "Naver" : /DaumApps|DaumDevice/i.test(i) ? "Daum" : /Instagram/i.test(i) ? "Instagram" : /FBAN|FBAV/i.test(i) ? "Facebook" : /Line\//i.test(i) ? "LINE" : /\bwv\b/i.test(i) ? "WebView" : "";
    return { android: e, wechat: t, host: a, embedded: !!a };
  }
  function $i(i) {
    let e = new URL(i), t = H() ? new URL(e.pathname + e.search, Ke) : e;
    if (!["http:", "https:"].includes(t.protocol)) throw Error("url");
    let a = new URL("/", t.origin), n = t.searchParams.get("bike");
    ["lumi", "mori", "bori"].includes(n) && a.searchParams.set("bike", n);
    let s = a.href, o = (r) => `intent://${a.host}${a.pathname}${a.search}#Intent;scheme=${a.protocol.slice(0, -1)};package=${r};S.browser_fallback_url=${encodeURIComponent(s)};end`;
    return { link: s, chrome: o("com.android.chrome"), samsung: o("com.sec.android.app.sbrowser") };
  }
  var gs = { en: { title: "Let’s reconnect your camera.", retry: "Try camera again", settings: "App permissions", native: "In App permissions, allow Camera. For voice with paired headphones, allow Microphone and Nearby devices too.", web: "Allow Camera in this browser’s site settings. If another app is using it, close that camera first.", embedded: "The in-app browser may block camera access. Open the same companion in your phone browser.", outside: "Open in Chrome", link: "Open companion link", failed: "Could not open settings. Open VELO SOUL in your phone’s app settings." }, ko: { title: "카메라를 다시 연결해 볼까요?", retry: "카메라 다시 켜기", settings: "앱 권한 설정", native: "앱 권한에서 카메라를 허용해 주세요. 연결된 이어폰으로 대화하려면 마이크와 근처 기기도 허용해 주세요.", web: "브라우저 사이트 설정에서 카메라를 허용해 주세요. 다른 앱에서 사용 중이면 해당 카메라를 먼저 꺼 주세요.", embedded: "앱 내 브라우저가 카메라를 제한할 수 있어요. 같은 소울을 휴대폰 브라우저에서 열어 주세요.", outside: "Chrome에서 열기", link: "소울 링크 열기", failed: "설정을 열지 못했어요. 휴대폰 앱 설정에서 VELO SOUL을 선택해 주세요." }, zh: { title: "重新连接相机", retry: "重试相机", settings: "打开 App 权限", native: "在 App 权限中允许相机。使用已配对耳机对话时，也请允许麦克风和附近设备。", web: "请在浏览器的网站设置中允许相机；如果其他 App 正在使用相机，请先关闭它。", embedded: "内置浏览器可能限制相机访问。可以在手机浏览器中打开同一个伙伴。", outside: "在 Chrome 打开", link: "打开伙伴链接", failed: "未能打开设置，请在手机的应用设置中找到 VELO SOUL。" } };
  function ys({ state: i, code: e, language: t = "en", selected: a = "lumi", scanning: n = false, document: s = globalThis.document }) {
    let o = s.getElementById("cameraRecovery");
    if (!o) return;
    if (o.hidden = i !== "error", o.hidden) {
      o.replaceChildren();
      return;
    }
    let r = gs[t] || gs.en, l = H(), c = Gt(globalThis.navigator?.userAgent || ""), h = (m, g) => {
      let b = s.createElement(m);
      return b.textContent = g, b;
    };
    o.replaceChildren(h("b", r.title), h("p", l ? r.native : c.embedded ? r.embedded : r.web));
    let d = s.createElement("div"), u = h("button", r.retry);
    if (u.dataset.action = "camera-start", u.className = "primary", d.append(u), bt()) {
      let m = h("button", r.settings);
      m.className = "secondary", m.onclick = () => Ci().catch(() => {
        o.querySelector("p").textContent = r.failed;
      }), d.append(m);
    } else if (c.embedded) {
      let m = $i(n ? Ke + "/?view=scan" : Ke + "/?bike=" + encodeURIComponent(a)), g = h("a", c.android ? r.outside : r.link);
      g.className = "secondary", g.href = c.android ? m.chrome : m.link, d.append(g);
    }
    o.append(d);
    let f = s.createElement("details");
    f.append(h("summary", t === "ko" ? "상세 정보" : t === "zh" ? "错误详情" : "Details"), h("small", String(e || "CameraError"))), o.append(f);
  }
  const navigationLabels = {
    en: ["Home", "Scan QR", "Diaries"],
    ko: ["홈", "QR 스캔", "라이딩 일기"],
    zh: ["首页", "扫码", "骑行日记"]
  };
  const navigationItems = [
    { action: 'data-nav="companions"', icon: '<path d="m3 10 9-7 9 7v10H3z M9 20v-7h6v7"/>' },
    { action: 'data-action="scan" class="scan-tab"', icon: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5 M8 8h3v3H8z M15 8h2v2h-2z M8 15h2v2H8z M14 14h3v3h-3z"/>' },
    { action: 'data-nav="journal"', icon: '<path d="M5 3h14v18H5z M9 8h6 M9 12h6 M9 16h4"/>' }
  ];
  function bs({ getLanguage = () => "en", document: document2 = globalThis.document } = {}) {
    const nav = document2.createElement("nav");
    nav.className = "app-tabbar";
    nav.dataset.noTranslate = "";
    nav.setAttribute("aria-label", "App navigation");
    function updateSelection() {
      const screen = document2.body.dataset.screen;
      const active = screen === "companions" ? 0 : ["journal", "diary"].includes(screen) ? 2 : 1;
      for (const [index, button] of Array.from(nav.querySelectorAll("button")).entries()) {
        if (index === active) button.setAttribute("aria-current", "page");
        else button.removeAttribute("aria-current");
      }
    }
    function render() {
      const labels = navigationLabels[getLanguage()] || navigationLabels.en;
      nav.innerHTML = navigationItems.map((item, index) => '<button type="button" ' + item.action + '><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + item.icon + "</svg><span>" + labels[index] + "</span></button>").join("");
      updateSelection();
    }
    document2.body.append(nav);
    render();
    const language = document2.querySelector("#languageSelect");
    document2.addEventListener("velo:screen", updateSelection);
    language?.addEventListener("change", render);
    return { dispose() {
      document2.removeEventListener("velo:screen", updateSelection);
      language?.removeEventListener("change", render);
      nav.remove();
    } };
  }
  Te();
  var Ie = ge("App", { web: () => Promise.resolve().then(() => (ks(), ws)).then((i) => new i.AppWeb()) });
  Te();
  function Cr(i) {
    i.CapacitorUtils.Synapse = new Proxy({}, { get(e, t) {
      return new Proxy({}, { get(a, n) {
        return (s, o, r) => {
          let l = i.Capacitor.Plugins[t];
          if (l === void 0) {
            r(new Error(`Capacitor plugin ${t} not found`));
            return;
          }
          if (typeof l[n] != "function") {
            r(new Error(`Method ${n} not found in Capacitor plugin ${t}`));
            return;
          }
          (async () => {
            try {
              let c = await l[n](s);
              o(c);
            } catch (c) {
              r(c);
            }
          })();
        };
      } });
    } });
  }
  function Mr(i) {
    i.CapacitorUtils.Synapse = new Proxy({}, { get(e, t) {
      return i.cordova.plugins[t];
    } });
  }
  function Ri(i = false) {
    typeof window > "u" || (window.CapacitorUtils = window.CapacitorUtils || {}, window.Capacitor !== void 0 && !i ? Cr(window) : window.cordova !== void 0 && Mr(window));
  }
  var Cs = ge("Geolocation", { web: () => Promise.resolve().then(() => (xs(), Ss)).then((i) => new i.GeolocationWeb()) });
  Ri();
  Te();
  Va();
  var Ya = ge("Filesystem", { web: () => Promise.resolve().then(() => (As(), Ls)).then((i) => new i.FilesystemWeb()) });
  Ri();
  Te();
  var Ps = ge("Share", { web: () => Promise.resolve().then(() => (Ts(), Es)).then((i) => new i.ShareWeb()) });
  var Er = "https://velo-soul-demo-production.up.railway.app/download.html";
  var Tr = (i) => Number.isSafeInteger(i) && i > 0 && i <= 21e8;
  function Ja(i = {}, e = "en") {
    let t = new URL(Er);
    return /^\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(i?.version || "") && /^\d+$/.test(String(i?.build || "")) && Tr(Number(i.build)) && (t.searchParams.set("installed", i.version), t.searchParams.set("build", String(i.build))), t.searchParams.set("lang", ["en", "ko", "zh"].includes(e) ? e : "en"), t.href;
  }
  function Pr(i) {
    let e = 0, t = /* @__PURE__ */ new Map(), a = (n) => ({ code: /0003|denied|permission/i.test(n?.code + " " + n?.message) ? 1 : 2, message: n?.message || "Location unavailable" });
    return { getCurrentPosition(n, s, o) {
      i.getCurrentPosition(o || {}).then(n, (r) => s?.(a(r)));
    }, watchPosition(n, s, o) {
      let r = ++e, l = { nativeId: null, cancelled: false };
      return t.set(r, l), i.watchPosition({ ...o, minimumUpdateInterval: 2e3 }, (c, h) => {
        l.cancelled || (h ? s?.(a(h)) : c && n(c));
      }).then((c) => {
        l.nativeId = c, l.cancelled && i.clearWatch({ id: c }).catch(() => {
        });
      }, (c) => {
        l.cancelled || s?.(a(c)), t.delete(r);
      }), r;
    }, clearWatch(n) {
      let s = t.get(n);
      s && (s.cancelled = true, t.delete(n), s.nativeId !== null && i.clearWatch({ id: s.nativeId }).catch(() => {
      }));
    } };
  }
  var $r = Pr(Cs);
  function Je() {
    return H() ? $r : globalThis.navigator?.geolocation;
  }
  async function Wt(i, e, { share: t = false } = {}) {
    if (!/^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(i) || !/^velo-soul-[\w.-]+\.(jpg|png)$/.test(e)) throw Error("Invalid image");
    if (await Ya.writeFile({ path: "VELO-SOUL/" + e, directory: Ht.Data, data: i.split(",")[1], recursive: true }), t) {
      let a = await Ya.writeFile({ path: e, directory: Ht.Cache, data: i.split(",")[1] });
      await Ps.share({ files: [a.uri], title: "VELO SOUL", dialogTitle: "Save or share" });
    }
    return { saved: true };
  }
  function $s({ onBack: i, onURL: e, onPause: t, onResume: a = () => {
  } }) {
    if (!H()) return;
    document.documentElement.classList.add("native-app");
    let n = document.querySelector("[data-app-download]");
    n && (n.href = Ja(), n.target = "_blank", n.rel = "noopener", Ie.getInfo().then((s) => {
      n.href = Ja(s, document.documentElement.lang.slice(0, 2));
    }).catch(() => {
    })), Ie.addListener("backButton", () => {
      i() === false && Ie.exitApp();
    }), Ie.addListener("appUrlOpen", (s) => e(s.url)), globalThis.Capacitor?.getPlatform?.() === "ios" ? (Ie.addListener("pause", t), Ie.addListener("resume", a)) : Ie.addListener("appStateChange", (s) => {
      s.isActive ? a() : t();
    }), Ie.getLaunchUrl().then((s) => {
      s?.url && e(s.url);
    }).catch(() => {
    }), document.addEventListener("click", async (s) => {
      let o = s.target.closest("a[download]");
      if (!o) return;
      let r = o.getAttribute("href") || "";
      if (!(!/^\/qr-(lumi|mori|bori)\.png$/.test(r) && !r.startsWith("data:image/jpeg;base64,"))) {
        s.preventDefault();
        try {
          let l = r.startsWith("data:") ? r : await new Promise(async (c, h) => {
            try {
              let d = await fetch(r);
              if (!d.ok) throw Error("Image unavailable");
              let u = new FileReader();
              u.onload = () => c(u.result), u.onerror = h, u.readAsDataURL(await d.blob());
            } catch (d) {
              h(d);
            }
          });
          await Wt(l, o.download, { share: true });
        } catch {
          let l = document.getElementById("toast");
          l && (l.textContent = { ko: "내보내기를 완료하지 못했어요. 다시 눌러주세요.", zh: "未能完成导出，请重试。" }[document.documentElement.lang.slice(0, 2)] || "Could not finish exporting. Please try again.", l.classList.add("show"), setTimeout(() => l.classList.remove("show"), 4200));
        }
      }
    });
  }
  var Vt = /* @__PURE__ */ new Map(), Yt = 0, _i = 0, Bt = null, Oe = (i, e, t) => {
    i.getAttribute(e) !== String(t) && i.setAttribute(e, String(t));
  };
  function Rs(i = document) {
    for (let e of i.querySelectorAll("[data-character-2d]")) {
      if (Vt.has(e)) continue;
      let t = e.querySelector(".soul-flat");
      t && Vt.set(e, { svg: t, phase: 0, legs: [...t.querySelectorAll("[data-flat-leg]")], feet: [...t.querySelectorAll("[data-flat-foot]")], wheels: [...t.querySelectorAll("[data-flat-wheel]")], crank: t.querySelector("[data-flat-crank]") });
    }
  }
  function Is(i) {
    if (Yt = requestAnimationFrame(Is), document.hidden || i - _i < 50) return;
    let e = Math.min(0.12, (i - _i) / 1e3 || 0.05);
    _i = i;
    let t = typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    for (let [a, n] of Vt) {
      if (!a.isConnected) {
        Vt.delete(a);
        continue;
      }
      let s = a.getBoundingClientRect(), o = s.width > 0 && s.height > 0 && s.bottom > 0 && s.top < innerHeight && s.right > 0 && s.left < innerWidth, r = a.dataset.toonState === "ready";
      if (Oe(n.svg, "data-flat-paused", !o || r), !o || r) continue;
      let l = a.dataset.previewActivity || a.dataset.activity || a.dataset.pose || "idle", c = Number(a.dataset.animationSpeed ?? a.dataset.speed ?? 12), h = Math.max(0, Math.min(1, Number(a.style.getPropertyValue("--speech-open")) || 0));
      if (Oe(n.svg, "data-activity", l), Oe(n.svg, "data-expression", a.dataset.expression || "rest"), Oe(n.svg, "data-mouth-active", a.dataset.mouthActive === "true"), Oe(n.svg, "data-stopped", l === "riding" && !(c > 0)), n.svg.style.getPropertyValue("--speech-open") !== String(h) && n.svg.style.setProperty("--speech-open", String(h)), l !== "riding" || t || !(c > 0)) continue;
      n.phase += e * Math.min(9, c * 0.45);
      let d = Oa(n.phase);
      for (let u = 0; u < 2; u++) Oe(n.legs[u], "d", d[u].path), Oe(n.feet[u], "transform", `translate(${d[u].x} ${d[u].y - 3})`);
      for (let u of n.wheels) Oe(u, "transform", `rotate(${Wn(n.phase)} ${u.dataset.flatWheel} 304)`);
      Oe(n.crank, "d", `M${d[0].x} ${d[0].y} L${d[1].x} ${d[1].y}`);
    }
  }
  function Os() {
    Rs(), Bt || (Bt = new MutationObserver((i) => {
      i.some((e) => e.addedNodes.length) && Rs();
    }), Bt.observe(document.body, { childList: true, subtree: true })), Yt || (Yt = requestAnimationFrame(Is));
  }
  function qs() {
    cancelAnimationFrame(Yt), Yt = 0, _i = 0, Bt?.disconnect(), Bt = null, Vt.clear();
  }
  async function _s(i) {
    let e = document.querySelector(`[data-character-2d][data-soul="${i}"] .soul-flat`);
    if (!e) return null;
    let t = e.cloneNode(true);
    t.setAttribute("width", "360"), t.setAttribute("height", "380"), t.setAttribute("data-mouth-active", "false");
    let a = document.createElementNS("http://www.w3.org/2000/svg", "style");
    a.textContent = ".soul-flat *{animation:none!important;transition:none!important}", t.append(a);
    let n = document.createElement("canvas");
    n.width = 360, n.height = 380;
    let s = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(t)], { type: "image/svg+xml;charset=utf-8" }));
    try {
      let o = await new Promise((r, l) => {
        let c = new Image();
        c.onload = () => r(c), c.onerror = l, c.src = s;
      });
      return n.getContext("2d").drawImage(o, 0, 0, 360, 380), n;
    } catch {
      return null;
    } finally {
      URL.revokeObjectURL(s);
    }
  }
  var se = "20261211-mobile132";
  var Ns = null, Ni = null, Za = false;
  function ji() {
    Za = true;
    Os();
    if (!document.querySelector("[data-character-toon]")) return;
    const pending = document.querySelectorAll(":is(.diary-summary-cover, .diary-entry-cover, .companion-profile-art, .encounter-portrait, .ride-rating-cover, .camera-fullscreen .soul-overlay) [data-character-toon]:not([data-toon-state])");
    for (const model of pending) model.dataset.toonState = globalThis.WebGL2RenderingContext ? "loading" : "fallback";
    if (!globalThis.WebGL2RenderingContext) return;
    if (Ni) {
      Ni.mountCharacters();
      return;
    }
    Ns ??= import("/character-toon.bundle.mjs?v=20261211-mobile132").catch(() => null);
    Ns.then((module) => {
      if (!Za) return;
      if (module) {
        Ni = module;
        module.mountCharacters();
      } else {
        for (const model of document.querySelectorAll('[data-toon-state="loading"]')) model.dataset.toonState = "fallback";
      }
    });
  }
  function Xa() {
    Za = false, Ni?.disposeCharacters(), qs();
  }
  async function js(i) {
    return Ni?.characterSnapshot(i) || await _s(i);
  }
  var Ze = Object.fromEntries(Object.entries(ne).map(([i, e]) => [i, { ko: `안녕, 나는 ${e.name}야. ${e.greeting.ko}`, en: `Hi, I’m ${e.en}. ${e.greeting.en}` }]));
  function Ds(i, e = "en", t = "en") {
    let a = (e === "auto" ? t : e) === "ko" ? "ko" : "en";
    return Ze[i] ? { text: Ze[i][a], language: a } : null;
  }
  function Kt(i, e, t) {
    let a = t === "ko" ? "ko" : "en";
    return Ze[e]?.[a] === i ? `/audio/characters13/${e}-${a}.wav?v=${se}` : null;
  }
  var Jt = class {
    constructor({ video: e, onState: t = () => {
    }, getMedia: a, isSecure: n, setTimer: s = (...r) => setTimeout(...r), clearTimer: o = (...r) => clearTimeout(...r) } = {}) {
      Object.assign(this, { video: e, onState: t, setTimer: s, clearTimer: o }), this.getMedia = a || ((r, l) => Ft(r, void 0, { isCurrent: l })), this.isSecure = n || (() => globalThis.isSecureContext && !!globalThis.navigator?.mediaDevices?.getUserMedia), this.sequence = 0, this.waits = /* @__PURE__ */ new Map(), this.stream = null;
    }
    release(e) {
      e?.getTracks().forEach((t) => t.stop());
    }
    stop() {
      this.sequence++;
      for (let [e, t] of this.waits) this.clearTimer(e), t();
      this.waits.clear(), this.release(this.stream), this.stream = null, this.video && (this.video.pause(), this.video.srcObject = null, this.video.style?.removeProperty("display"));
    }
    deadline(e, t, a = "TimeoutError") {
      let n;
      return Promise.race([e, new Promise((s, o) => {
        n = this.setTimer(() => o(Object.assign(Error(a), { name: a })), t), this.waits.set(n, () => o(Object.assign(Error("Cancelled"), { name: "AbortError" })));
      })]).finally(() => {
        this.clearTimer(n), this.waits.delete(n);
      });
    }
    async start() {
      this.stop();
      let e = this.sequence, t = () => e === this.sequence;
      if (!this.isSecure()) {
        this.onState("error", "카메라를 지원하는 휴대폰 브라우저에서 HTTPS 주소를 열어주세요. 미리보기로도 체험할 수 있어요.", "UnsupportedError");
        return;
      }
      this.onState("requesting", "브라우저의 카메라 권한 안내에서 허용을 선택해주세요.");
      let a;
      try {
        let n = [{ facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } }, { facingMode: { ideal: "environment" } }, true];
        for (let o = 0; o < n.length; o++) {
          let r = false;
          try {
            let l = this.getMedia({ audio: false, video: n[o] }, t).then((c) => r || !t() ? (this.release(c), null) : c);
            a = await this.deadline(l, 45e3);
            break;
          } catch (l) {
            if (r = true, !t()) return;
            if (o === n.length - 1 || !["OverconstrainedError", "ConstraintNotSatisfiedError", "NotReadableError", "AbortError"].includes(l.name)) throw l;
          }
        }
        if (!t()) {
          this.release(a);
          return;
        }
        if (!a) throw Error("No stream");
        this.stream = a;
        let s = this.video;
        if (s.muted = true, s.defaultMuted = true, s.playsInline = true, s.autoplay = true, s.setAttribute?.("playsinline", ""), s.setAttribute?.("webkit-playsinline", ""), s.setAttribute?.("muted", ""), s.style && (s.style.display = "block"), s.srcObject = a, await this.deadline(Promise.resolve(s.play()), 8e3, "PlaybackTimeoutError"), !t()) return;
        a.getVideoTracks().forEach((o) => o.addEventListener("ended", () => {
          t() && (this.stop(), this.onState("error", "카메라 연결이 끝났어요. 다시 켤 수 있어요.", "TrackEndedError"));
        }, { once: true })), this.onState("live", "카메라가 켜졌어요.");
      } catch (n) {
        if (!t()) return;
        this.stop(), this.onState("error", { NotAllowedError: "카메라 사용이 허용되지 않았어요. 주소창의 사이트 설정에서 허용한 뒤 다시 켜주세요.", NotFoundError: "사용할 수 있는 카메라가 없어요. 미리보기로 소울을 만나보세요.", NotReadableError: "카메라를 열 수 없어요. 다른 앱에서 사용 중인지 확인해주세요.", TimeoutError: "카메라 권한 요청이 지연돼요. 권한 안내를 확인한 뒤 다시 눌러주세요.", PlaybackTimeoutError: "카메라 화면을 시작하지 못했어요. 다시 켜기를 눌러주세요." }[n.name] || "카메라를 시작하지 못했어요. 다시 시도하거나 미리보기로 계속해주세요.", n.name || "CameraError");
      }
    }
  };
  var B = { lumi: { name: "모리", en: "Mori", type: "호기심 많은 소울", tag: "호기심형", number: "024", image: `soul-blue.webp?v=${se}`, color: "#3759d9", tint: "#e9efff", emoji: "✦", invite: "저 모퉁이 너머엔 뭐가 있을까?", desc: "작은 발견에도 눈을 반짝이는 친구", sense: "카메라로 발견해요", hello: "안녕, 나는 이 자전거에 사는 모리야. 네가 보는 풍경을 나도 함께 보고 싶어.", during: "방금 나뭇잎 그림자가 바퀴를 따라 움직였어. 이런 작은 발견이 나는 참 좋아.", pause: "나 여기 있어. 잠깐 말 없이 같이 달려도 좋아.", end: "오늘 네 옆에서 달린 시간이 내게는 작은 모험이었어.", mood: "호기심이 반짝이는 중", diary: "너와 나란히 달리는 동안 세상이 조금 더 궁금해졌어. 다음엔 어떤 장면을 함께 만나게 될까?" }, mori: { name: "루루", en: "Lulu", type: "느긋한 소울", tag: "여유형", number: "017", image: `soul-mint.webp?v=${se}`, color: "#187962", tint: "#e6f2e9", emoji: "≈", invite: "서두르지 않아도 괜찮아. 나랑 갈래?", desc: "바람과 햇살의 속도를 아는 친구", sense: "날씨와 속도를 느껴요", hello: "안녕, 나는 이 자전거에 사는 루루야. 오늘은 네 속도에 맞춰서 같이 갈게.", during: "바람이 잠깐 스쳐 갔네. 아무 말 없이 달리는 시간도 나는 좋아.", pause: "응, 조용히 곁에 있을게. 필요하면 다시 불러줘.", end: "같이 달리니 평범한 오후가 조금 따뜻해졌어.", mood: "마음까지 느긋해졌어", diary: "빠르게 도착하는 것보다 네 곁에 머무는 시간이 좋았어. 말 없이 함께한 순간도 오래 기억할게." }, bori: { name: "포포", en: "Popo", type: "먹보 소울", tag: "먹보형", number: "036", image: `soul-orange.webp?v=${se}`, color: "#b65a29", tint: "#fff0df", emoji: "◒", invite: "맛있는 이야기는 내가 준비했어!", desc: "골목마다 맛있는 상상을 하는 친구", sense: "GPS로 맛있는 길을 찾아요", hello: "안녕, 나는 이 자전거에 사는 포포야. 오늘도 같이 달릴 친구를 기다리고 있었어.", during: "따뜻한 빵 냄새를 상상했더니 기분이 좋아졌어. 너랑 같이 달려서 그런가?", pause: "좋아, 지금은 조용히 함께할게. 빵 이야기는 나중에 해도 되니까!", end: "오늘 우리 같이 보낸 시간이 제일 맛있는 기억이 될 것 같아.", mood: "함께라서 배부른 마음", diary: "오늘 가장 맛있는 기억은 너랑 같이 달린 시간이야. 다음번에도 내 옆자리를 비워 둘게!" } };
  for (let [i, e] of Object.entries(ne)) Object.assign(B[i], { name: e.name, en: e.en, type: e.title.ko, image: Bn, color: e.color, tint: e.tint, invite: e.greeting.ko, desc: e.story.ko, hello: Ze[i].ko });
  var Di = { lumi: [{ id: "car", label: "특이한 색의 차", title: "보라색 자동차 발견", line: "저 보라색 차 봤어? 포도알이 바퀴를 달고 가는 것 같아! 잠깐 멈춰서 같이 볼까?", memory: "보라색 자동차를 상상하며 한참 웃었어." }, { id: "tree", label: "빛과 그림자", title: "나뭇잎 그림자 발견", line: B.lumi.during, audio: "during", memory: "나뭇잎 그림자를 따라 작은 모험을 했어." }], mori: [{ id: "speed", label: "빠른 속도", title: "조금만 천천히", line: "조금 빠르게 달리고 있네. 괜찮다면 우리, 속도를 낮추고 바람을 느껴볼까?", memory: "서로의 속도를 맞춰 보는 시간이 좋았어." }, { id: "sun", label: "맑은 날씨", title: "햇살 좋은 오후", line: "햇살이 참 포근해. 다음에는 강가의 나무 그늘에서 잠깐 쉬어 갈까?", memory: "따뜻한 햇살과 강가의 그늘을 상상했어." }], bori: [{ id: "cafe", label: "카페 근처", title: "골목의 작은 카페", line: "저 골목에 카페가 있다고 상상해 봐! 잠깐 쉬면서 따뜻한 빵 한 입, 어때?", memory: "작은 카페에서 쉬어 가는 상상을 했어." }, { id: "hungry", label: "배고픈 순간", title: "슬슬 출출하지 않아?", line: B.bori.during, audio: "during", memory: "빵 이야기를 나누니 평범한 길도 맛있어졌어." }] };
  function en(payload, currentOrigin) {
    try {
      const url = new URL(payload);
      const trustedOrigins = [
        "https://velo-soul-demo-production.up.railway.app",
        "https://velo-soul-ride-1009.honest-cocoa-0895.chatgpt.site",
        "https://velo-soul-galaxy-s26.xiaolimao666.chatgpt.site",
        "https://velo-soul-galaxy-s25-ultra.xiaolimao666.chatgpt.site",
        currentOrigin
      ];
      if (!["http:", "https:"].includes(url.protocol) || !trustedOrigins.includes(url.origin)) return null;
      if (!["/", "/ride", "/"].includes(url.pathname)) return null;
      const bike = url.searchParams.get("bike");
      return Object.hasOwn(B, bike) ? bike : null;
    } catch {
      return null;
    }
  }
  function Fi(i) {
    return i && Number.isFinite(i.lat) && Math.abs(i.lat) <= 90 && Number.isFinite(i.lon) && Math.abs(i.lon) <= 180 && Number.isFinite(i.accuracy) && i.accuracy >= 0 && i.accuracy <= 60 && Number.isFinite(i.time);
  }
  function Xe(i, e) {
    let t = (n) => n * Math.PI / 180, a = Math.sin(t(e.lat - i.lat) / 2) ** 2 + Math.cos(t(i.lat)) * Math.cos(t(e.lat)) * Math.sin(t(e.lon - i.lon) / 2) ** 2;
    return 6371e3 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));
  }
  function Fs(i, e) {
    if (!Fi(e)) return false;
    let t = i.at(-1);
    if (t) {
      let a = (e.time - t.time) / 1e3, n = Xe(t, e);
      if (a <= 0 || n < 3 || n / a > 25) return false;
    }
    return i.push(e), true;
  }
  function Zt(i) {
    return i.reduce((e, t, a) => e + (a ? Xe(i[a - 1], t) : 0), 0);
  }
  function zs(i, e = 600, t = 300) {
    if (!i.length) return [];
    let a = Math.cos(i[0].lat * Math.PI / 180), n = i.map((u) => [u.lon * a, -u.lat]), s = n.map((u) => u[0]), o = n.map((u) => u[1]), r = Math.min(...s), l = Math.min(...o), c = Math.max(...s) - r, h = Math.max(...o) - l, d = Math.min((e - 80) / (c || 1e-6), (t - 80) / (h || 1e-6));
    return n.map(([u, f]) => [40 + (e - 80 - c * d) / 2 + (u - r) * d, 40 + (t - 80 - h * d) / 2 + (f - l) * d]);
  }
  var zi = (i) => Number.isFinite(i) && i >= 0 && i < 90, Ui = class {
    constructor({ now: e = Date.now, onChange: t = () => {
    } } = {}) {
      Object.assign(this, { now: e, onChange: t }), this.reset();
    }
    reset() {
      this.rideMode = false, this.state = "idle", this.speed = null, this.lastAt = null, this.lowSince = null, this.highSince = null, this.entranceUntil = 0, this.rideEntranceUntil = 0, this.positions = [];
    }
    snapshot() {
      return { state: this.state, speed: this.speed, animationSpeed: this.state === "riding" ? this.now() < this.rideEntranceUntil ? 12 : zi(this.speed) ? this.speed : 0 : 0, pace: this.speed >= 22 ? "fast" : this.speed >= 10 ? "normal" : "slow" };
    }
    fallback() {
      return this.rideMode ? "resting" : "idle";
    }
    setRideMode(e) {
      return this.rideMode === !!e ? this.snapshot() : (this.rideMode = !!e, this.rideEntranceUntil = e ? this.now() + 5e3 : 0, this.pause());
    }
    emit(e) {
      return this.state = e, this.onChange(this.snapshot()), this.snapshot();
    }
    enter(e) {
      return this.rideMode ? this.tick() : (this.entranceUntil = this.now() + (e === "mori" ? 3600 : 2400), this.emit("greeting"));
    }
    position(e, t) {
      let a = this.now();
      if (!e || ![e.lat, e.lon, e.time, e.accuracy].every(Number.isFinite) || Math.abs(e.lat) > 90 || Math.abs(e.lon) > 180 || e.accuracy < 0 || e.accuracy > 40 || a - e.time > 1e4 || e.time - a > 5e3) return this.positions = [], this.sample(null);
      if (this.positions.at(-1)?.time >= e.time) return this.snapshot();
      if (this.positions = this.positions.filter((n) => e.time - n.time <= 8e3), this.positions.push(e), this.positions = this.positions.slice(-16), !zi(t)) {
        let n = this.positions.find((r) => e.time - r.time >= 2e3), s = n ? (e.time - n.time) / 1e3 : 0, o = n ? Xe(n, e) : 0;
        t = s ? o > Math.max(4, n.accuracy, e.accuracy) ? o / s * 3.6 : 0 : null;
      }
      return this.sample(t, { accuracy: e.accuracy, time: e.time });
    }
    sample(e, { accuracy: t = 0, time: a = this.now() } = {}) {
      let n = this.now();
      return !zi(e) || !Number.isFinite(t) || t > 40 || t < 0 || !Number.isFinite(a) || n - a > 1e4 || a - n > 5e3 ? (this.speed = null, this.lastAt = null, this.lowSince = null, this.highSince = null, this.tick()) : this.lastAt !== null && a <= this.lastAt ? this.snapshot() : (this.speed = e, this.lastAt = a, e >= 2.5 ? (this.highSince ?? (this.highSince = n), this.lowSince = null) : e <= 1.5 ? (this.lowSince ?? (this.lowSince = n), this.highSince = null) : (this.lowSince = null, this.highSince = null), this.tick());
    }
    tick() {
      let e = this.now();
      return this.rideMode && e < this.rideEntranceUntil ? this.emit("riding") : e < this.entranceUntil ? this.emit("greeting") : this.lastAt === null || e - this.lastAt > 8e3 ? (this.speed = null, this.lowSince = null, this.highSince = null, this.emit(this.fallback())) : this.speed >= 2.5 && e - this.highSince >= 1e3 ? this.emit("riding") : this.speed <= 1.5 && e - this.lowSince >= 2e3 ? this.emit("resting") : this.rideMode && this.state === "riding" && this.highSince === null ? this.emit("resting") : this.emit(this.state === "greeting" ? this.fallback() : this.state);
    }
    pause() {
      return this.entranceUntil = 0, this.lastAt = null, this.speed = null, this.lowSince = null, this.highSince = null, this.positions = [], this.tick();
    }
  };
  function Xt(i, e, t = "ko") {
    for (let a of i.querySelectorAll(".character-puppet")) {
      let n = e.state || "idle";
      a.dataset.activity !== n && (a.dataset.activity = n), a.dataset.speed = String(e.speed ?? 0), a.dataset.animationSpeed = String(e.animationSpeed ?? e.speed ?? 0), a.dataset.pace !== e.pace && (a.dataset.pace = e.pace || "slow");
      let s = ne[a.dataset.soul], o = s?.rest[t] || s?.rest.en, r = n === "resting" ? o : n === "riding" ? { ko: "함께 자전거를 타요", en: "Riding together", zh: "一起骑自行车" }[t] : { ko: "곁에 있어요", en: "Right here with you", zh: "就在你身边" }[t], c = `${t === "ko" ? s?.name : t === "zh" ? s?.zh : s?.en} · ${r}`;
      a.getAttribute("aria-label") !== c && a.setAttribute("aria-label", c);
    }
    for (let a of i.querySelectorAll("[data-character-speed]")) {
      let n = zi(e.speed) ? e.speed.toFixed(1) : "—";
      a.textContent !== n && (a.textContent = n);
    }
  }
  var Us = { zh: { title: "连接你所在的地方", connect: "连接 GPS 定位", stop: "停止定位", retry: "重新连接 GPS", off: "尚未连接定位", waiting: "正在请求定位权限并等待 GPS 信号…", connected: "GPS 已连接 · 正在更新位置", weak: "定位精度不足，等待更准的信号", denied: "定位权限未获允许。请在浏览器网站设置中允许定位，再重试。", error: "暂时无法获取位置。请确认手机定位已开启，在室外重试。", unsupported: "当前环境无法定位，请用手机浏览器打开 HTTPS 链接。", paused: "定位已暂停，可重新连接。", privacy: "只请求定位，不开启相机或麦克风。用于地图、附近地点与天气；天气查询使用约 2km 的网格位置。", accuracy: "精度", coordinates: "当前位置" }, en: { title: "Connect to where you are", connect: "Connect GPS location", stop: "Stop location", retry: "Reconnect GPS", off: "Location is not connected", waiting: "Requesting location permission and waiting for GPS…", connected: "GPS connected · updating your location", weak: "Waiting for a more accurate location", denied: "Location permission was not granted. Allow location in the browser’s site settings, then retry.", error: "Location is unavailable. Enable phone location and try again outdoors.", unsupported: "Location is unavailable here. Open the HTTPS link in your phone browser.", paused: "Location paused. You can reconnect.", privacy: "Requests location only, without camera or microphone. Used for the map, nearby places and weather; weather queries use an approximately 2 km grid.", accuracy: "Accuracy", coordinates: "Current position" }, ko: { title: "지금 있는 곳과 연결하기", connect: "GPS 위치 연결", stop: "위치 연결 끄기", retry: "GPS 다시 연결", off: "아직 위치가 연결되지 않았어요", waiting: "위치 권한과 GPS 신호를 기다리고 있어요…", connected: "GPS 연결됨 · 위치를 업데이트하고 있어요", weak: "더 정확한 위치 신호를 기다리고 있어요", denied: "위치 권한이 허용되지 않았어요. 브라우저의 사이트 설정에서 위치를 허용한 뒤 다시 시도해주세요.", error: "위치를 찾지 못했어요. 휴대폰 위치 기능을 켜고 실외에서 다시 시도해주세요.", unsupported: "이 환경에서는 위치를 사용할 수 없어요. 휴대폰 브라우저에서 HTTPS 링크를 열어주세요.", paused: "위치 연결을 잠시 멈췄어요. 다시 연결할 수 있어요.", privacy: "카메라나 마이크 없이 위치 권한만 요청해요. 지도·주변 장소·날씨에 사용하며, 날씨 조회에는 약 2km 격자 위치를 사용해요.", accuracy: "정확도", coordinates: "현재 위치" } }, Qs = { ko: "위치 정보와 개인정보", en: "Location details & privacy", zh: "定位详情与隐私" };
  function Gs(i, e = Date.now()) {
    let t = i?.coords;
    return !t || ![t.latitude, t.longitude, t.accuracy, i.timestamp].every(Number.isFinite) || Math.abs(t.latitude) > 90 || Math.abs(t.longitude) > 180 || t.accuracy < 0 || e - i.timestamp > 3e4 || i.timestamp - e > 5e3 ? null : { lat: t.latitude, lon: t.longitude, accuracy: t.accuracy, time: i.timestamp };
  }
  function Hs(i, { language: e = "ko", state: t = "off", active: a = false, point: n = null } = {}) {
    let s = Us[e] || Us.en, o = s[t] || s.off;
    for (let r of i.querySelectorAll("[data-gps-toggle]")) r.textContent = a ? s.stop : ["denied", "error", "paused", "unsupported"].includes(t) ? s.retry : s.connect, r.setAttribute("aria-pressed", String(a));
    for (let r of i.querySelectorAll("[data-gps-summary]")) r.textContent = Qs[e] || Qs.en;
    for (let r of i.querySelectorAll("[data-gps-title]")) r.textContent = s.title;
    for (let r of i.querySelectorAll("[data-gps-status]")) r.textContent = o + (n ? " · " + s.accuracy + " ±" + Math.round(n.accuracy) + " m" : "");
    for (let r of i.querySelectorAll("[data-gps-detail]")) r.textContent = n ? s.coordinates + ": " + n.lat.toFixed(5) + ", " + n.lon.toFixed(5) : "";
    for (let r of i.querySelectorAll("[data-gps-privacy]")) r.textContent = s.privacy;
    return o;
  }
  var Qi = class {
    constructor({ session: e, mediaDevices: t = e.navigator?.mediaDevices, onChange: a = () => {
    } }) {
      Object.assign(this, { session: e, mediaDevices: t, onChange: a }), this.devices = [], this.state = "system", this.media = /* @__PURE__ */ new Map(), e.devices = this;
      let n = Gt(e.navigator?.userAgent || ""), s = n.android && (n.embedded || H()) ? "media" : "stream";
      e.playbackMode = s, this.changed = () => {
        e.changed?.(), this.refresh();
      }, this.visible = () => {
        e.document?.hidden || this.changed();
      }, t?.addEventListener?.("devicechange", this.changed), e.document?.addEventListener?.("visibilitychange", this.visible);
    }
    canPlay() {
      return true;
    }
    notify() {
      this.disposed || this.onChange(this);
    }
    destination() {
      let e = this.session.getContext();
      return this.context !== e && (this.gain?.disconnect(), this.context = e, this.gain = e.createGain(), this.gain.gain.value = 1, this.gain.connect(e.destination)), this.gain;
    }
    refresh() {
      if (this.disposed) return Promise.resolve();
      if (this.refreshing) return this.refreshAgain = true, this.refreshing;
      let e = Promise.resolve().then(async () => {
        do {
          this.refreshAgain = false;
          try {
            let t = await this.mediaDevices?.enumerateDevices?.();
            if (this.disposed) return;
            this.devices = Array.isArray(t) ? t.filter((a) => a.kind === "audioinput") : [];
          } catch {
          }
          this.notify();
        } while (this.refreshAgain && !this.disposed);
      }).finally(() => {
        this.refreshing === e && (this.refreshing = null);
      });
      return this.refreshing = e, e;
    }
    inputLabel() {
      return [...this.session.inputs.values()].map((e) => e.getInput?.()?.label).find(Boolean) || "";
    }
    routeMedia(e) {
      return !!e;
    }
    dispose() {
      this.disposed = true, this.mediaDevices?.removeEventListener?.("devicechange", this.changed), this.session.document?.removeEventListener?.("visibilitychange", this.visible);
      for (let e of this.media.values()) e.disconnect();
      this.media.clear(), this.gain?.disconnect();
    }
  }, Gi = { en: { button: "Sound help", close: "Done", route: "Sound follows your device.", hint: "Choose your headphones in the phone’s media output. Allow microphone access to talk. This page cannot pair headphones or select the output.", embedded: "This in-app browser may control sound. Pause here, then open the same companion in Chrome or Samsung Internet.", permissions: "App permissions", chrome: "Open Chrome", samsung: "Open Samsung Internet", link: "Original companion link", failed: "Open VELO SOUL permissions in your phone settings." }, ko: { button: "소리 도움말", close: "완료", route: "기기의 소리 설정을 따라요.", hint: "휴대폰 미디어 출력에서 이어폰을 선택하고 대화하려면 마이크를 허용해 주세요. 웹페이지는 이어폰을 연결하거나 출력을 선택하지 않아요.", embedded: "앱 내 브라우저가 소리를 제어할 수 있어요. 대화를 멈춘 뒤 같은 소울을 Chrome 또는 삼성 인터넷에서 열어 주세요.", permissions: "앱 권한 설정", chrome: "Chrome에서 열기", samsung: "삼성 인터넷에서 열기", link: "원래 소울 링크", failed: "휴대폰 설정에서 VELO SOUL 앱 권한을 열어 주세요." }, zh: { button: "声音帮助", close: "完成", route: "声音跟随设备设置。", hint: "请在手机的媒体输出中选择耳机，并允许麦克风后开始对话。网页不会配对耳机或选择输出设备。", embedded: "内置浏览器可能控制声音输出。请暂停这里的对话，再用 Chrome 或三星浏览器打开同一个伙伴。", permissions: "打开 App 权限", chrome: "用 Chrome 打开", samsung: "用三星浏览器打开", link: "原来的伙伴链接", failed: "请在手机设置中打开 VELO SOUL 的应用权限。" } }, Hi = (i) => `<div class="audio-device-entry" data-no-translate><button class="audio-device-button" type="button" data-audio-devices>${(Gi[i] || Gi.en).button}</button></div>`;
  function Ws({ getLanguage: i, document: e = globalThis.document }) {
    let t = e.createElement("dialog");
    t.className = "audio-device-dialog", t.dataset.noTranslate = "", t.setAttribute("aria-labelledby", "audioDeviceTitle"), e.body.append(t);
    let a = (s, o) => {
      let r = e.createElement(s);
      return r.textContent = o, r;
    };
    function n() {
      let s = Gi[i()] || Gi.en;
      if (e.querySelectorAll("[data-audio-devices]").forEach((h) => {
        h.textContent !== s.button && (h.textContent = s.button);
      }), !t.open) return;
      let o = a("div", "");
      o.className = "audio-device-heading";
      let r = a("h2", s.button);
      r.id = "audioDeviceTitle";
      let l = a("button", s.close);
      if (l.type = "button", l.onclick = () => t.close(), o.append(r, l), t.replaceChildren(o, a("p", s.route), a("p", s.hint)), bt()) {
        let h = a("button", s.permissions);
        h.className = "secondary", h.onclick = () => Ci().catch(() => {
          t.append(a("p", s.failed));
        }), t.append(h);
      }
      let c = Gt(globalThis.navigator?.userAgent || "");
      if (c.embedded && !H()) {
        t.append(a("p", s.embedded));
        let h = $i(e.location.href);
        if (c.android) for (let [u, f] of [[s.chrome, h.chrome], [s.samsung, h.samsung]]) {
          let m = a("a", u);
          m.href = f, m.className = "secondary", t.append(m);
        }
        let d = a("a", s.link);
        d.href = h.link, t.append(d);
      }
    }
    return e.addEventListener("click", (s) => {
      s.target.closest("[data-audio-devices]") && (t.open || t.showModal(), n());
    }), e.querySelector("#languageSelect")?.addEventListener("change", n), { dialog: t, paint: n };
  }
  var St = { ko: { enter: "전체 화면", exit: "전체 화면 닫기", title: "전체 화면 지도" }, en: { enter: "Full screen", exit: "Exit full screen", title: "Full screen map" }, zh: { enter: "全屏地图", exit: "退出全屏", title: "全屏地图" } }, Wi = null, Ir = 'button:not(:disabled),a[href],select:not(:disabled),input:not(:disabled),summary,[tabindex="0"]', Bi = class {
    constructor({ getRoot: e, getLanguage: t, onResize: a = () => {
    } }) {
      Object.assign(this, { getRoot: e, getLanguage: t, onResize: a });
    }
    get active() {
      return !!this.shell;
    }
    get copy() {
      return St[this.getLanguage()] || St.ko;
    }
    open(e) {
      if (this.active) return;
      let t = this.getRoot();
      if (!t?.isConnected) return;
      Wi?.close(), Wi = this, this.root = t, this.doc = t.ownerDocument, this.previousFocus = e || this.doc.activeElement;
      let a = t.querySelector(".map-tools");
      a && (a.open = false);
      let n = t.closest(".camera-fullscreen") || t.closest(".home-map-stack") || this.doc;
      this.placeholder = this.doc.createElement("div"), this.placeholder.className = "map-fullscreen-placeholder", this.placeholder.style.height = t.getBoundingClientRect().height + "px", t.before(this.placeholder);
      let s = this.shell = this.doc.createElement("dialog");
      s.className = "map-fullscreen-shell", s.dataset.noTranslate = "", s.setAttribute("aria-label", this.copy.title), s.innerHTML = '<header class="map-fullscreen-header"><b data-full-map-title></b><div data-full-map-gps></div><button type="button" class="map-fullscreen-exit" data-full-map-exit>×</button></header><div class="map-fullscreen-voice" data-full-map-voice hidden></div>';
      let o = n.querySelector("[data-gps-toggle]");
      if (o) {
        let c = o.cloneNode(true);
        c.removeAttribute("id"), s.querySelector("[data-full-map-gps]").append(c);
      }
      let r = n.querySelector(".ride-voice-controls");
      if (r) {
        let c = s.querySelector("[data-full-map-voice]");
        c.hidden = false, s.classList.add("has-voice"), c.append(r.cloneNode(true));
        let h = n.querySelector('[data-action="audio-unlock"]');
        h && c.append(h.cloneNode(true));
      }
      this.doc.body.append(s), s.prepend(t), t.classList.add("map-is-fullscreen"), this.doc.body.classList.add("map-fullscreen-open"), this.onCancel = (c) => {
        c.preventDefault(), this.close();
      }, this.onClose = () => this.close(), this.onExit = () => this.close(), s.addEventListener("cancel", this.onCancel), s.addEventListener("close", this.onClose), s.querySelector("[data-full-map-exit]").addEventListener("click", this.onExit), this.onKey = (c) => {
        if (c.key === "Escape") {
          c.preventDefault(), this.close();
          return;
        }
        if (c.key !== "Tab") return;
        let h = [...s.querySelectorAll(Ir)].filter((m) => {
          if (m.closest("[hidden]")) return false;
          for (let g = m.parentElement; g && g !== s; g = g.parentElement) if (g.tagName === "DETAILS" && !g.open && !g.querySelector("summary")?.contains(m)) return false;
          return m.getClientRects().length > 0;
        });
        if (!h.length) {
          c.preventDefault(), s.querySelector("[data-full-map-exit]").focus();
          return;
        }
        let d = h[0], u = h.at(-1), f = this.doc.activeElement;
        c.shiftKey && (f === d || !s.contains(f)) ? (c.preventDefault(), u.focus()) : !c.shiftKey && (f === u || !s.contains(f)) && (c.preventDefault(), d.focus());
      }, s.addEventListener("keydown", this.onKey), this.language();
      let l = false;
      try {
        typeof s.showModal == "function" && (s.showModal(), l = true);
      } catch {
      }
      if (!l) {
        s.setAttribute("open", ""), s.setAttribute("role", "dialog"), s.setAttribute("aria-modal", "true"), this.inertSiblings = [...this.doc.body.children].filter((c) => c !== s).map((c) => ({ el: c, inert: c.hasAttribute("inert") }));
        for (let { el: c } of this.inertSiblings) c.setAttribute("inert", "");
        this.onFocus = (c) => {
          this.shell && !s.contains(c.target) && s.querySelector("[data-full-map-exit]").focus();
        }, this.doc.addEventListener("focusin", this.onFocus);
      }
      s.querySelector("[data-full-map-exit]").focus({ preventScroll: true }), this.onResize();
    }
    language() {
      let e = this.getRoot(), t = this.copy;
      for (let n of e?.querySelectorAll("[data-map-fullscreen]") || []) n.setAttribute("aria-label", t.enter), n.title = t.enter, n.querySelector("span").textContent = t.enter;
      if (!this.shell) return;
      this.shell.setAttribute("aria-label", t.title), this.shell.querySelector("[data-full-map-title]").textContent = t.title;
      let a = this.shell.querySelector("[data-full-map-exit]");
      a.setAttribute("aria-label", t.exit), a.title = t.exit;
    }
    close({ restoreFocus: e = true } = {}) {
      let t = this.shell;
      if (t) {
        this.shell = null, Wi === this && (Wi = null), t.removeEventListener("cancel", this.onCancel), t.removeEventListener("close", this.onClose), t.removeEventListener("keydown", this.onKey), this.onFocus && this.doc.removeEventListener("focusin", this.onFocus), this.onFocus = null;
        for (let { el: a, inert: n } of this.inertSiblings || []) n || a.removeAttribute("inert");
        this.inertSiblings = null, this.root.classList.remove("map-is-fullscreen"), this.placeholder.parentNode ? this.placeholder.replaceWith(this.root) : this.root.remove();
        try {
          t.open && typeof t.close == "function" && t.close();
        } catch {
        }
        t.remove(), this.doc.body.classList.remove("map-fullscreen-open"), this.onResize(), e && this.previousFocus?.isConnected && this.previousFocus.focus({ preventScroll: true }), this.root = null, this.placeholder = null, this.previousFocus = null;
      }
    }
    destroy() {
      this.close({ restoreFocus: false });
    }
  };
  function tn(i = "ko") {
    return ["coalesce", ["get", "name:" + i], ["get", i === "en" ? "name:latin" : "name:nonlatin"], ["get", "name"]];
  }
  function Bs(i = "ko", e = "#187962") {
    let t = (o, r, l, c, h = {}) => ({ id: o, type: r, source: "openmaptiles", "source-layer": l, paint: c, ...h }), a = ["interpolate", ["linear"], ["zoom"], 6, 0.4, 12, 1.6, 16, 8, 19, 26], n = ["Noto Sans Regular"], s = (o = 12) => ({ "text-field": tn(i), "text-font": n, "text-size": o, "text-max-width": 8 });
    return { version: 8, name: "VELO SOUL · Seoul paper garden", glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf", sources: { openmaptiles: { type: "vector", url: "https://tiles.openfreemap.org/planet" }, journey: { type: "geojson", data: { type: "FeatureCollection", features: [] } } }, layers: [{ id: "paper", type: "background", paint: { "background-color": "#f5f2e9" } }, t("landscape", "fill", "landcover", { "fill-color": ["match", ["get", "class"], ["wood", "grass"], "#dee9d3", "sand", "#efeadb", "#e8ebde"], "fill-opacity": 0.65 }), t("parks", "fill", "park", { "fill-color": "#d2e3c5", "fill-opacity": 0.7 }), t("garden-land", "fill", "landuse", { "fill-color": ["match", ["get", "class"], ["park", "grass", "recreation_ground", "cemetery"], "#dce8cd", ["hospital", "school"], "#eee6db", "#eeeae1"], "fill-opacity": 0.65 }), t("han-river", "fill", "water", { "fill-color": "#b7d8d8" }), t("small-streams", "line", "waterway", { "line-color": "#b7d8d8", "line-width": ["interpolate", ["linear"], ["zoom"], 8, 0.6, 15, 2.5, 19, 9] }), t("buildings", "fill", "building", { "fill-color": "#e4e0d4", "fill-outline-color": "#d9d5c7" }, { minzoom: 14 }), t("road-edge", "line", "transportation", { "line-color": "#ddd6c7", "line-width": ["interpolate", ["linear"], ["zoom"], 6, 1, 12, 2.8, 16, 10, 19, 29] }, { filter: ["match", ["get", "class"], ["motorway", "trunk", "primary", "secondary", "tertiary", "minor", "service"], true, false], layout: { "line-cap": "round", "line-join": "round" } }), t("roads", "line", "transportation", { "line-color": ["match", ["get", "class"], ["motorway", "trunk"], "#ead4a7", ["primary", "secondary"], "#fbf5df", "#fffdf7"], "line-width": a }, { filter: ["match", ["get", "class"], ["motorway", "trunk", "primary", "secondary", "tertiary", "minor", "service"], true, false], layout: { "line-cap": "round", "line-join": "round" } }), t("paths", "line", "transportation", { "line-color": "#9eb58b", "line-width": ["interpolate", ["linear"], ["zoom"], 12, 0.6, 16, 1.6, 19, 4], "line-dasharray": [2, 2] }, { minzoom: 12, filter: ["match", ["get", "class"], ["path", "track"], true, false] }), t("rail", "line", "transportation", { "line-color": "#c8c0b2", "line-width": 1, "line-dasharray": [3, 3] }, { minzoom: 12, filter: ["==", ["get", "class"], "rail"] }), t("districts", "line", "boundary", { "line-color": "#d2cebf", "line-width": 1, "line-dasharray": [2, 3] }, { filter: ["<=", ["get", "admin_level"], 6] }), { id: "our-path-halo", type: "line", source: "journey", paint: { "line-color": "#fff", "line-width": 8 }, layout: { "line-cap": "round", "line-join": "round" } }, { id: "our-path", type: "line", source: "journey", paint: { "line-color": e, "line-width": 4 }, layout: { "line-cap": "round", "line-join": "round" } }, t("water-names", "symbol", "water_name", { "text-color": "#56878c", "text-halo-color": "#d4e7e5", "text-halo-width": 1 }, { layout: { ...s(12), "text-letter-spacing": 0.12 } }), t("park-names", "symbol", "park", { "text-color": "#657f55", "text-halo-color": "#edf3e4", "text-halo-width": 1.5 }, { minzoom: 12, layout: s(11) }), t("street-names", "symbol", "transportation_name", { "text-color": "#727562", "text-halo-color": "#fffdf6", "text-halo-width": 2 }, { minzoom: 13, layout: { ...s(12), "symbol-placement": "line", "text-letter-spacing": 0.02 } }), t("town-names", "symbol", "place", { "text-color": "#6d7463", "text-halo-color": "#faf8ef", "text-halo-width": 2 }, { filter: ["match", ["get", "class"], ["country", "state", "province", "city", "town", "suburb", "quarter", "neighbourhood"], true, false], layout: { ...s(["interpolate", ["linear"], ["zoom"], 5, 11, 11, 14, 16, 16]), "text-letter-spacing": 0.04 } }), t("landmarks", "circle", "poi", { "circle-radius": 3, "circle-color": "#b48c5e", "circle-stroke-color": "#fffaf0", "circle-stroke-width": 1.5 }, { minzoom: 13, filter: ["match", ["get", "class"], ["attraction", "museum", "monument", "castle", "art_gallery", "park"], true, false] }), t("landmark-names", "symbol", "poi", { "text-color": "#80613f", "text-halo-color": "#fffaf0", "text-halo-width": 2 }, { minzoom: 13, filter: ["match", ["get", "class"], ["attraction", "museum", "monument", "castle", "art_gallery", "park"], true, false], layout: { ...s(11), "text-anchor": "top", "text-offset": [0, 0.6] } }), t("cafes", "symbol", "poi", { "text-color": "#ad8a6d", "text-halo-color": "#fffaf0", "text-halo-width": 1.5 }, { minzoom: 16, filter: ["match", ["get", "class"], ["cafe", "bakery", "restaurant"], true, false], layout: { ...s(10), "text-padding": 5 } })] };
  }
  function Vs(i = []) {
    let e = i.filter((t) => Number.isFinite(t.lat) && Number.isFinite(t.lon) && Math.abs(t.lat) <= 85 && Math.abs(t.lon) <= 180).map((t) => [t.lon, t.lat]);
    return { type: "FeatureCollection", features: e.length > 1 ? [{ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: e } }] : [] };
  }
  var K = (i, e, t) => ({ ko: i, en: e, zh: t }), Le = (i) => `https://en.wikipedia.org/wiki/${i}`, ei = (i) => `https://whc.unesco.org/en/list/${i}/`, ke = (i, e, t) => i + e / 60 + t / 3600, te = (i, e, t, a, n, s, o, r, l) => ({ id: i, kind: e, region: t, lat: a, lon: n, name: K(s, o, r), source: l, positionType: "representative" }), Vi = [...Ut.map((i) => ({ ...i, region: "seoul", positionType: "representative", kind: i.id === "gyeongbokgung" ? "palace" : i.kind })), te("changdeokgung", "palace", "seoul", ke(37, 34, 44), ke(126, 59, 28), "창덕궁", "Changdeokgung Palace", "昌德宫", ei(816)), te("jongmyo", "temple", "seoul", ke(37, 34, 29), ke(126, 59, 37), "종묘", "Jongmyo Shrine", "宗庙", ei(738)), te("n-seoul-tower", "tower", "seoul", 37.551216, 126.988276, "남산서울타워", "N Seoul Tower", "南山首尔塔", Le("N_Seoul_Tower")), te("hwaseong", "fortress", "gyeonggi", ke(37, 16, 19.992), ke(127, 0, 29.988), "수원 화성", "Suwon Hwaseong Fortress", "水原华城", ei(817)), te("namhansanseong", "fortress", "gyeonggi", 37.47889, 127.18111, "남한산성", "Namhansanseong", "南汉山城", Le("Namhansanseong")), te("seoraksan", "nature", "gangwon", 38.11944, 128.46556, "설악산", "Seoraksan", "雪岳山", Le("Seoraksan")), te("gongsanseong", "fortress", "chungcheong", 36.46306, 127.12639, "공주 공산성", "Gongsanseong Fortress", "公州公山城", Le("Gongsanseong")), te("hahoe", "village", "gyeongsang", 36.53917, 128.51667, "안동 하회마을", "Andong Hahoe Village", "安东河回村", Le("Hahoe_Folk_Village")), te("cheomseongdae", "tower", "gyeongsang", 35.834722, 129.219, "경주 첨성대", "Cheomseongdae", "庆州瞻星台", Le("Cheomseongdae")), te("bulguksa", "temple", "gyeongsang", 35.79, 129.33222, "불국사", "Bulguksa Temple", "佛国寺", Le("Bulguksa")), te("seokguram", "temple", "gyeongsang", ke(35, 47, 29.393), ke(129, 20, 56.504), "석굴암", "Seokguram Grotto", "石窟庵", ei(736)), te("haeinsa", "temple", "gyeongsang", ke(35, 48, 6.019), ke(128, 5, 55.36), "해인사 장경판전", "Haeinsa Janggyeong Panjeon", "海印寺藏经板殿", ei(737)), te("haeundae", "coast", "busan", 35.15855, 129.16053, "해운대해수욕장", "Haeundae Beach", "海云台海水浴场", Le("Haeundae_Beach")), te("gamcheon", "village", "busan", ke(35, 6, 5), ke(129, 0, 33), "감천문화마을", "Gamcheon Culture Village", "甘川文化村", "https://www.wikidata.org/wiki/Q18641306"), te("naganeupseong", "village", "jeolla", 34.90694, 127.33889, "순천 낙안읍성", "Naganeupseong Folk Village", "顺天乐安邑城", Le("Naganeupseong")), te("hallasan", "nature", "jeju", 33.36167, 126.52917, "한라산", "Hallasan", "汉拿山", Le("Hallasan")), te("seongsan", "nature", "jeju", 33.4585, 126.942, "성산일출봉", "Seongsan Ilchulbong", "城山日出峰", Le("Seongsan_Ilchulbong"))], et = { all: K("한국 전체", "All Korea", "韩国全图"), seoul: K("서울", "Seoul", "首尔"), gyeonggi: K("경기", "Gyeonggi", "京畿"), gangwon: K("강원", "Gangwon", "江原"), chungcheong: K("충청", "Chungcheong", "忠清"), gyeongsang: K("경상 · 경주", "Gyeongsang · Gyeongju", "庆尚 · 庆州"), busan: K("부산", "Busan", "釜山"), jeolla: K("전라", "Jeolla", "全罗"), jeju: K("제주", "Jeju", "济州") }, Ks = { palace: K("궁궐", "Palace", "宫殿"), temple: K("사찰 · 사당", "Temple / shrine", "寺庙／宗庙"), fortress: K("성곽", "Fortress", "古城"), village: K("마을", "Village", "村落"), tower: K("탑 · 관측대", "Tower / observatory", "塔／观测台"), nature: K("산 · 자연", "Mountain / nature", "山岳自然"), coast: K("해변", "Coast", "海岸"), park: K("공원", "Park", "公园"), cafe: K("카페", "Cafe", "咖啡馆") }, tt = { ko: { region: "지역", all: "한국 전체 보기", near: "내 위치로", browse: "명소 목록", selected: "명소 위치", source: "좌표 출처", representative: "명소 대표 지점 · 입구나 자전거 경로가 아니에요.", close: "닫기", group: "개 장소 · 확대하기", explore: "한국의 명소를 만나보세요", key: "궁궐 · 사찰 · 자연", count: "개 장소" }, en: { region: "Region", all: "Explore Korea", near: "My location", browse: "Browse places", selected: "Place location", source: "Coordinate source", representative: "Representative point · not an entrance or cycling route.", close: "Close", group: "places · zoom in", explore: "Discover places across Korea", key: "Palaces · temples · nature", count: "places" }, zh: { region: "地区", all: "韩国全图", near: "回到定位", browse: "浏览名胜", selected: "景点位置", source: "坐标来源", representative: "景点代表位置 · 不代表入口或骑行路线。", close: "关闭", group: "处地点 · 点击放大", explore: "发现韩国各地的风景", key: "宫殿 · 寺庙 · 自然", count: "处地点" } }, Ys = { palace: '<path d="M2 10l10-6 10 6H2M5 10v9h14v-9M9 19v-5h6v5M3 21h18"/>', temple: '<path d="M12 2v3M7 8l5-3 5 3H7M5 13l7-4 7 4H5M3 18l9-4 9 4H3M7 18v4m10-4v4"/>', fortress: '<path d="M3 21V7h4v3h3V5h4v5h3V7h4v14H3M9 21v-6h6v6"/>', village: '<path d="M2 11l6-5 6 5M4 10v10h8V10M10 6l5-4 7 6M15 9v11h5V8M7 20v-5h3"/>', tower: '<path d="M12 2v4M7 6h10v4H7V6M9 10l-2 11h10l-2-11M4 21h16M10 15h4"/>', nature: '<path d="M2 20L10 4l5 10 3-6 4 12H2M7 10l3 2 2-3"/>', coast: '<path d="M3 17q3-3 6 0t6 0 6 0M3 21q3-3 6 0t6 0 6 0M12 14V4M4 8q8-10 16 0H4"/>', park: '<path d="M12 3L5 12h3l-4 5h16l-4-5h3L12 3M12 17v4"/>', cafe: '<path d="M4 7h12v7a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V7M16 8h2a3 3 0 0 1 0 6h-2M4 21h15M8 3v1M12 3v1"/>' }, Yi = (i) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${Ys[i] || Ys.palace}</svg>`;
  Vi=liveLandmarks; et=liveMapRegions; Ks=liveMapKinds; Ys=liveMapIcons;
  function Js(i, e, t = 42) {
    let a = [];
    for (let n of i) {
      let s = e([n.lon, n.lat]), o = a.find((r) => Math.hypot(r.x - s.x, r.y - s.y) < t);
      o ? o.places.push(n) : a.push({ x: s.x, y: s.y, places: [n] });
    }
    return a;
  }
  var it = { ko: { title: "오늘, 우리가 만날 풍경", subtitle: "서울에서 시작하는 작은 지도", loading: "서울의 길을 펼치고 있어요…", preview: "서울 미리보기 · 내 위치 아님", live: "실제 GPS 위치 · 기록된 여정", failed: "지도를 불러오지 못했어요. 다시 시도하거나 소울과 먼저 만나세요.", retry: "지도 다시 열기", note: "OpenStreetMap의 한국 도로·공원·명소. 경로 안내나 자전거 통행 가능 여부를 뜻하지 않아요.", privacy: "지도 타일은 OpenFreeMap에서 불러와요. 공급자는 표시 지역과 IP를 알 수 있지만, 전체 GPS 경로를 업로드하지 않아요." }, en: { title: "A little world to share", subtitle: "A small map, beginning in Seoul", loading: "Unfolding the streets of Seoul…", preview: "Seoul preview · not your location", live: "Live GPS position · recorded journey", failed: "The map could not load. Retry, or meet your soul first.", retry: "Retry map", note: "Korean roads, parks and places from OpenStreetMap. This is not routing or confirmation that cycling is permitted.", privacy: "Tiles load from OpenFreeMap, which receives the viewed area and your IP. Your full GPS trail is not uploaded." }, zh: { title: "今天，会遇见怎样的风景", subtitle: "从首尔展开的一张小地图", loading: "正在展开首尔的街道…", preview: "首尔预览 · 不是你的定位", live: "真实 GPS 位置 · 已记录的旅程", failed: "地图暂时未能加载。可以重试，也可以先认识灵魂。", retry: "重新加载地图", note: "使用 OpenStreetMap 的韩国道路、公园与名胜数据；不提供导航或确认自行车通行权限。", privacy: "地图瓦片来自 OpenFreeMap，供应方会接收显示区域和 IP，不会收到完整 GPS 轨迹。" } }, Ki;
  function Or() {
    if (!Ki) {
      let i = document.createElement("link");
      i.rel = "stylesheet", i.href = `/vendor/maplibre/maplibre-gl.css?v=${se}`, i.dataset.maplibre = "", document.querySelector("[data-maplibre]") || document.head.append(i), Ki = import(`/vendor/maplibre/maplibre-gl.mjs?v=${se}`).catch((t) => {
        throw Ki = null, t;
      });
    }
    return Ki;
  }
  var Ae = (i, e) => i[e] || i.ko, Zs = (i, e = "all") => {
    let t = tt[i], a = Vi.filter((n) => inMapRegion(n,e));
    return `<details class="map-explore map-tools"><summary><span>${t.browse}</span><span class="map-tools-count">${a.length}</span><span class="map-tools-chevron" aria-hidden="true">⌄</span></summary><div class="map-tools-body"><div class="map-region-row"><label>${t.region}<select data-map-region>${Object.entries(et).map(([n, s]) => `<option value="${n}" ${n === e ? "selected" : ""}>${Ae(s, i)}</option>`).join("")}</select></label><button data-map-all>${t.all}</button><button data-map-location>${t.near}</button></div><div class="map-directory"><div class="map-places">${a.map((n) => `<button data-map-place="${n.id}">${Yi(n.kind)}<span>${Ae(n.name, i)}</span></button>`).join("")}</div></div></div></details>`;
  };
  function Ji(i = "ko", e = false) {
    let t = it[i] ? i : "ko", a = it[t], n = tt[t];
    return `<section class="korea-map ${e ? "compact-map" : "discovery-map"}" data-korea-map data-no-translate><div class="map-title"><div><span>KOREA / A LITTLE WORLD</span><h2 data-map-title>${a.title}</h2></div><span class="map-north" aria-hidden="true">N ↑</span></div><div class="map-viewport"><button type="button" class="map-expand-button" data-map-fullscreen aria-label="${St[t].enter}" title="${St[t].enter}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M8 3H3v5M16 3h5v5M3 16v5h5M21 16v5h-5"/></svg><span>${St[t].enter}</span></button><div class="korea-map-canvas" data-map-canvas role="region" aria-label="${n.explore}"></div><div class="map-loading" data-map-loading role="status"><span class="map-loading-orbit" aria-hidden="true">✧</span><p>${a.loading}</p><button data-map-retry hidden>${a.retry}</button></div><div class="map-quick-actions"><button type="button" data-map-all aria-label="${n.all}" title="${n.all}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6ZM9 3v15M15 6v15"/></svg></button><button type="button" data-map-location aria-label="${n.near}" title="${n.near}" disabled><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4"/></svg></button></div></div><div class="map-caption"><span data-map-caption>${a.preview}</span><span class="map-key" data-map-place-word>${n.key}</span></div><div data-map-controls>${Zs(t)}</div><div data-map-detail class="map-place-detail" aria-live="polite" hidden></div><details class="map-privacy"><summary>${t === "zh" ? "地图数据与隐私" : t === "en" ? "Map data & privacy" : "지도 데이터와 개인정보"}</summary><p class="map-data-note" data-map-note>${a.note}</p><p data-map-privacy>${a.privacy}</p><a href="https://openfreemap.org/" target="_blank" rel="noopener">OpenFreeMap</a> · <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">© OpenMapTiles</a> · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors · ODbL</a><p>Landmarks: UNESCO · Visit Seoul · Wikimedia. <a href="/landmark-sources.html">${n.source}</a></p></details></section>`;
  }
  var xt = class {
    constructor({ getLanguage: e = () => "ko" } = {}) {
      this.getLanguage = e, this.epoch = 0, this.markers = [], this.region = "all", this.fullscreen = new Bi({ getRoot: () => this.root, getLanguage: () => this.lang, onResize: () => {
        let t = this.map?.cooperativeGestures;
        this.fullscreen.active ? t?.disable() : t?.enable(), this.map?.resize?.();
      } });
    }
    get lang() {
      return it[this.getLanguage()] ? this.getLanguage() : "ko";
    }
    get places() {
      return Vi.filter((e) => inMapRegion(e,this.region));
    }
    attach(e, t = []) {
      this.destroy(), e && (this.root = e, this.points = t, this.region = "all", this.manualBrowse = false, this.state = "loading", this.onClick = (a) => {
        let n = a.target.closest("[data-map-fullscreen]");
        n && this.fullscreen.open(n);
        let s = a.target.closest("[data-map-place]");
        if (s && this.selectPlace(s.dataset.mapPlace), a.target.closest("[data-map-all]") && this.setRegion("all"), a.target.closest("[data-map-location]") && this.points?.length && (this.manualBrowse = false, this.region = "all", this.selected = null, this.renderControls(), this.update(this.points, true), this.addPlaces()), a.target.closest("[data-map-close]") && (this.selected = null, this.renderDetail()), a.target.closest("[data-map-retry]")) {
          let o = this.fullscreen.active;
          this.attach(e, this.points), o && this.fullscreen.open(e.querySelector("[data-map-fullscreen]"));
        }
      }, this.onChange = (a) => {
        a.target.matches("[data-map-region]") && this.setRegion(a.target.value);
      }, this.onToggle = (a) => {
        this.fullscreen.active && a.target.matches(".map-tools") && a.target.open && (this.selected = null, this.renderDetail());
      }, e.addEventListener("toggle", this.onToggle, true), e.addEventListener("click", this.onClick), e.addEventListener("change", this.onChange), this.renderControls(), typeof ResizeObserver < "u" && (this.mapResize = new ResizeObserver((a) => {
        let n = a[0]?.contentRect;
        n?.width > 0 && n?.height > 0 && this.map?.resize();
      }), this.mapResize.observe(e.querySelector("[data-map-canvas]"))), !(typeof IntersectionObserver > "u") && (this.observer = new IntersectionObserver((a) => {
        a.some((n) => n.isIntersecting) && (this.observer.disconnect(), this.open());
      }, { rootMargin: "120px" }), this.observer.observe(e)));
    }
    async open() {
      let e = this.epoch, t = this.root;
      this.timer = setTimeout(() => this.fail(e), 15e3);
      try {
        let a = await Or();
        if (e !== this.epoch || !t.isConnected) return;
        this.lib = a, a.setWorkerUrl(`/vendor/maplibre/maplibre-gl-worker.mjs?v=${se}`);
        let n = getComputedStyle(t).getPropertyValue("--accent").trim() || "#187962";
        this.map = new a.Map({ container: t.querySelector("[data-map-canvas]"), style: Bs(this.lang, n), center: [126.997, 37.557], zoom: 11.4, minZoom: 4, maxZoom: 18, attributionControl: t.closest(".camera-fullscreen") ? false : { compact: true }, cooperativeGestures: !this.fullscreen.active && !t.closest(".camera-fullscreen"), localIdeographFontFamily: "sans-serif", canvasContextAttributes: { antialias: false }, fadeDuration: 0 }), this.map.addControl(new a.NavigationControl({ showCompass: false }), "top-right"), t.closest(".camera-fullscreen") || this.map.addControl(new a.ScaleControl({ maxWidth: 88, unit: "metric" }), "bottom-left"), this.map.on("resize", () => this.addPlaces()), this.map.on("load", () => {
          if (e !== this.epoch) return;
          clearTimeout(this.timer), this.state = "ready", t.querySelector("[data-map-loading]").hidden = true, t.classList.add("map-ready"), this.selected ? this.selectPlace(this.selected.id) : this.manualBrowse ? this.fitPlaces(this.places) : this.update(this.points, true), this.addPlaces();
        }), this.map.on("moveend", () => this.addPlaces()), this.map.on("dragstart", () => {
          this.manualBrowse = true;
        }), this.map.on("error", () => {
          e === this.epoch && this.state !== "ready" && this.fail(e);
        });
      } catch {
        this.fail(e);
      }
    }
    fail(e) {
      if (e !== this.epoch || !this.root) return;
      this.state = "failed";
      let t = this.root.querySelector("[data-map-loading]");
      t.hidden = false, t.querySelector("p").textContent = it[this.lang].failed, t.querySelector("button").hidden = false;
    }
    renderControls() {
      if (!this.root) return;
      let e = this.root.querySelector("[data-map-controls]"), t = e.querySelector("details")?.open;
      e.innerHTML = Zs(this.lang, this.region), e.querySelector("details").open = !!t;
      for (let a of this.root.querySelectorAll("[data-map-location]")) a.disabled = !this.points?.length;
      this.renderDetail();
    }
    setRegion(e) {
      et[e] && (this.region = e, this.manualBrowse = true, this.selected = null, this.renderControls(), this.fitPlaces(this.places), this.addPlaces(), this.root.querySelector("[data-map-caption]").textContent = Ae(et[e], this.lang));
    }
    fitPlaces(e) {
      if (this.state !== "ready" || !e.length) return;
      if (e.length === 1) {
        let a = e[0];
        this.map.flyTo({ center: [a.lon, a.lat], zoom: 12, duration: 600 });
        return;
      }
      let t = new this.lib.LngLatBounds();
      for (let a of e) t.extend([a.lon, a.lat]);
      this.map.fitBounds(t, { padding: 48, maxZoom: 14, duration: 600 });
    }
    selectPlace(e) {
      let t = Vi.find((a) => a.id === e);
      if (t) {
        if (this.selected = t, this.manualBrowse = true, this.renderDetail(), this.fullscreen.active) {
          let a = this.root.querySelector(".map-tools");
          a && (a.open = false), this.root.querySelector("[data-map-close]")?.focus({ preventScroll: true });
        }
        this.state === "ready" && this.map.flyTo({ center: [t.lon, t.lat], zoom: t.kind === "nature" ? 12 : 15, duration: 600 }), this.root.querySelector("[data-map-caption]").textContent = Ae(t.name, this.lang);
      }
    }
    renderDetail() {
      if (!this.root) return;
      let e = this.root.querySelector("[data-map-detail]"), t = this.selected, a = tt[this.lang];
      if (e.hidden = !t, !t) {
        e.replaceChildren();
        return;
      }
      e.innerHTML = `<div class="map-place-heading">${Yi(t.kind)}<div><small>${Ae(et[t.region], this.lang)} · ${Ae(Ks[t.kind], this.lang)}</small><h3></h3></div><button data-map-close aria-label="${a.close}">×</button></div><p data-map-point-note></p><a target="_blank" rel="noopener">${a.source} ↗</a>`, e.querySelector("h3").textContent = Ae(t.name, this.lang), e.querySelector("[data-map-point-note]").textContent = `${a.representative} ${t.lat.toFixed(5)}, ${t.lon.toFixed(5)}`, e.querySelector("a").href = t.source;
    }
    addPlaces() {
      if (this.state !== "ready" || !this.map) return;
      let e = document.activeElement?.dataset?.mapMarker;
      for (let n of this.markers) n.marker.remove();
      this.markers = [];
      let t = Js(this.places, (n) => this.map.project(n)), a = this.map.getZoom();
      for (let n of t) {
        let s = n.places[0], o = n.places.length > 1, r = tt[this.lang], l = document.createElement("button");
        l.type = "button", l.dataset.mapMarker = s.id, l.className = "soul-map-pin " + (o ? "map-cluster" : s.kind) + (a < 13 ? " pin-icon-only" : "");
        let c = o ? `${n.places.length} ${r.group}` : Ae(s.name, this.lang);
        l.setAttribute("aria-label", c), l.title = c, l.innerHTML = o ? `<strong>${n.places.length}</strong><span></span>` : `${Yi(s.kind)}<span></span>`, l.querySelector("span").textContent = o ? Ae(et[s.region], this.lang) : c, l.onclick = () => {
          o ? (this.manualBrowse = true, this.fitPlaces(n.places)) : this.selectPlace(s.id);
        }, this.markers.push({ p: s, el: l, marker: new this.lib.Marker({ element: l, anchor: "center" }).setLngLat([s.lon, s.lat]).addTo(this.map) });
      }
      e && this.markers.find((n) => n.p.id === e)?.el.focus({ preventScroll: true });
    }
    update(e = [], t = false) {
      this.points = e;
      let a = Vs(e);
      for (let s of this.root?.querySelectorAll("[data-map-location]") || []) s.disabled = !e.length;
      if (!this.map || this.state !== "ready") return;
      this.map.getSource("journey")?.setData(a);
      let n = e.at(-1);
      if (n || (this.position?.remove(), this.position = null, this.manualBrowse || (this.root.querySelector("[data-map-caption]").textContent = it[this.lang].preview)), !n && t && !this.manualBrowse && this.map.fitBounds([[126.95, 37.51], [127.075, 37.6]], { padding: 32, duration: 0 }), n && Number.isFinite(n.lon) && Number.isFinite(n.lat)) {
        if (this.position) this.position.setLngLat([n.lon, n.lat]);
        else {
          let s = document.createElement("div");
          s.className = "our-map-position", s.setAttribute("aria-label", tt[this.lang].near), this.position = new this.lib.Marker({ element: s }).setLngLat([n.lon, n.lat]).addTo(this.map);
        }
        if (!this.manualBrowse) {
          if (t && e.length > 1) {
            let s = new this.lib.LngLatBounds();
            for (let o of e) s.extend([o.lon, o.lat]);
            this.map.fitBounds(s, { padding: 45, maxZoom: 16, duration: 0 });
          } else (t || e.length === 1) && this.map.jumpTo({ center: [n.lon, n.lat], zoom: 14 });
          this.root.querySelector("[data-map-caption]").textContent = it[this.lang].live;
        }
      }
    }
    language() {
      if (!this.root) return;
      let e = this.lang, t = it[e], a = tt[e];
      this.fullscreen.language(), this.root.querySelector("[data-map-canvas]").setAttribute("aria-label", a.explore), this.root.querySelector(".map-privacy summary").textContent = e === "zh" ? "地图数据与隐私" : e === "en" ? "Map data & privacy" : "지도 데이터와 개인정보", this.root.querySelector('.map-privacy a[href="/landmark-sources.html"]').textContent = a.source, this.root.querySelector("[data-map-retry]").textContent = t.retry, this.state === "loading" && (this.root.querySelector("[data-map-loading] p").textContent = t.loading), this.root.querySelector("[data-map-title]").textContent = t.title, this.root.querySelector("[data-map-note]").textContent = t.note, this.root.querySelector("[data-map-privacy]").textContent = t.privacy, this.root.querySelector("[data-map-caption]").textContent = this.selected ? Ae(this.selected.name, e) : this.manualBrowse ? Ae(et[this.region], e) : this.points?.length ? t.live : t.preview, this.root.querySelector("[data-map-place-word]").textContent = a.key;
      for (let n of this.root.querySelectorAll(".map-quick-actions button")) {
        let s = n.hasAttribute("data-map-all") ? a.all : a.near;
        n.title = s, n.setAttribute("aria-label", s);
      }
      if (this.renderControls(), this.state === "ready") {
        this.addPlaces();
        for (let n of this.map.getStyle().layers.filter((s) => s.type === "symbol")) this.map.setLayoutProperty(n.id, "text-field", tn(e));
      } else this.state === "failed" && this.fail(this.epoch);
    }
    destroy() {
      this.fullscreen.destroy(), this.epoch++, clearTimeout(this.timer), this.observer?.disconnect(), this.mapResize?.disconnect(), this.mapResize = null, this.root && (this.root.removeEventListener("click", this.onClick), this.root.removeEventListener("change", this.onChange), this.root.removeEventListener("toggle", this.onToggle, true));
      for (let e of this.markers) e.marker.remove();
      this.markers = [], this.selected = null, this.position?.remove(), this.position = null, this.map?.remove(), this.map = null, this.root = null;
    }
  };
  var Zi = { zh: { camera: "相机", map: "地图", title: "切换骑行画面", center: "回到当前位置", live: "相机仍开启 · 可随时关闭", off: "相机未开启", hint: "地图与相机切换不影响语音对话" }, en: { camera: "Camera", map: "Map", title: "Switch ride view", center: "My location", live: "Camera is still on · turn off any time", off: "Camera is off", hint: "Conversation continues when switching views" }, ko: { camera: "카메라", map: "지도", title: "라이딩 화면 전환", center: "현재 위치로", live: "카메라 켜짐 · 언제든 끌 수 있어요", off: "카메라 꺼짐", hint: "화면을 바꿔도 음성 대화는 계속돼요" } };
  function Xs(i) {
    let e = Zi[i] || Zi.en;
    return `<div class="scene-map-layer" hidden data-no-translate>${Ji(i, true)}<p class="scene-camera-note" data-scene-camera>${e.off}</p><p class="scene-map-hint">${e.hint}</p></div>`;
  }
  var Xi = class {
    constructor({ getLanguage: e, getPoints: t, isCameraLive: a, map: n = new xt({ getLanguage: e }) }) {
      Object.assign(this, { getLanguage: e, getPoints: t, isCameraLive: a, map: n }), this.mode = "camera";
    }
    switch(e, t) {
      if (!e || !["camera", "map"].includes(t)) return;
      this.root !== e && (this.destroy(), this.root = e), this.mode = t, e.dataset.sceneMode = t, e.querySelectorAll("[data-scene-mode]").forEach((n) => n.setAttribute("aria-pressed", String(n.dataset.sceneMode === t)));
      let a = e.querySelector(".scene-map-layer");
      if (a.hidden = t !== "map", t === "map") {
        let n = a.querySelector("[data-korea-map]");
        this.map.root !== n ? this.map.attach(n, this.getPoints()) : (this.map.map?.resize(), this.map.update(this.getPoints()));
      } else this.map.map?.stop();
      this.language();
    }
    update() {
      this.mode === "map" && this.map.update(this.getPoints()), this.cameraStatus();
    }
    cameraStatus() {
      if (this.root) {
        let e = Zi[this.getLanguage()];
        this.root.querySelector("[data-scene-camera]").textContent = e[this.isCameraLive() ? "live" : "off"];
      }
    }
    language() {
      if (!this.root) return;
      let e = Zi[this.getLanguage()];
      for (let t of this.root.querySelectorAll("[data-scene-mode]")) t.textContent = e[t.dataset.sceneMode];
      this.root.querySelector(".scene-map-hint").textContent = e.hint, this.map.language(), this.cameraStatus();
    }
    destroy() {
      this.resize?.disconnect(), this.resize = null, this.map.destroy(), this.root = null, this.mode = "camera";
    }
  };
  var ea = { en: { title: "The path we shared", moments: "Photo moments", empty: "No route was recorded on this ride.", alt: "Recorded ride route, with photo moments along the distance line." }, ko: { title: "우리가 함께 지나온 길", moments: "사진을 남긴 순간", empty: "이번 여정에는 기록된 경로가 없어요.", alt: "이동 거리선에 사진을 찍은 순간을 표시한 라이딩 경로." }, zh: { title: "一起走过的路", moments: "留下照片的时刻", empty: "这次骑行没有记录路线。", alt: "本次骑行路线，下方里程线上标出了拍照的时刻。" } }, eo = (i) => ea[i] || ea.en, an = (i) => String(i).replace(/[&<>"']/g, (e) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[e]), to = (i) => Array.isArray(i) && i.length <= 1800 && i.every(Fi), nn = 480 / 760;
  function io(i, e, t, a) {
    let n = i?.route;
    if (!to(n) || !n.length || !Number.isInteger(e) || e < 0 || e >= i.photos?.length || !Number.isFinite(t) || !Fi(a) || t - a.time > 15e3 || t - a.time < 0) return false;
    let s = n.at(-1);
    return s.time > t || Xe(s, a) > Math.max(60, a.accuracy) || (i.photoMoments ?? (i.photoMoments = []), i.photoMoments.some((o) => o.photoIndex === e)) ? false : (i.photoMoments.push({ photoIndex: e, at: t, pointIndex: n.length - 1, distanceM: Zt(n) }), true);
  }
  function qr(i) {
    let e = i?.route;
    if (!to(e) || e.length < 2) return null;
    let t = Zt(e);
    if (!Number.isFinite(t) || t < 1) return null;
    let a = [0];
    for (let o = 1; o < e.length; o++) a.push(a[o - 1] + Xe(e[o - 1], e[o]));
    let n = /* @__PURE__ */ new Set(), s = [];
    for (let o of Array.isArray(i.photoMoments) ? i.photoMoments : []) !o || !Number.isInteger(o.photoIndex) || o.photoIndex < 0 || o.photoIndex >= i.photos?.length || n.has(o.photoIndex) || !Number.isInteger(o.pointIndex) || o.pointIndex < 0 || o.pointIndex >= e.length || !Number.isFinite(o.distanceM) || Math.abs(o.distanceM - a[o.pointIndex]) > 1 || (n.add(o.photoIndex), s.push({ ...o, fraction: Math.max(0, Math.min(1, o.distanceM / t)) }));
    return { points: e, meters: t, moments: s };
  }
  function sn(i, e = "en") {
    let t = qr(i);
    if (!t) return null;
    let a = eo(e), n = B[i.soul]?.color || "#6b9665", s = zs(t.points, 712, 338).map(([f, m]) => [f + 24, m + 18]), o = s.map((f) => f.map((m) => m.toFixed(2)).join(",")).join(" "), r = s[0], l = s.at(-1), c = t.moments.map((f) => {
      let m = s[f.pointIndex];
      return `<circle cx="${m[0]}" cy="${m[1]}" r="6" fill="#fcfbf6" stroke="${n}" stroke-width="3"/>`;
    }).join(""), h = t.moments.map((f) => `<circle cx="${28 + 704 * f.fraction}" cy="412" r="8" fill="${n}"/>`).join(""), d = new Intl.NumberFormat(e, { minimumFractionDigits: t.meters >= 1e3 ? 1 : 2, maximumFractionDigits: t.meters >= 1e3 ? 1 : 2 }).format(t.meters / 1e3), u = `<svg xmlns="http://www.w3.org/2000/svg" width="760" height="480" viewBox="0 0 760 480"><title>${an(a.alt)}</title><rect width="760" height="480" fill="#fcfbf6"/><rect x="0" y="0" width="760" height="370" rx="16" fill="#eef2e9"/><defs><pattern id="dots" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".8" fill="#c8d3c2"/></pattern></defs><rect width="760" height="370" rx="16" fill="url(#dots)"/><polyline points="${o}" fill="none" stroke="#fffef9" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><polyline points="${o}" fill="none" stroke="${n}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>${c}<circle cx="${r[0]}" cy="${r[1]}" r="10" fill="#fcfbf6" stroke="${n}" stroke-width="4"/><circle cx="${l[0]}" cy="${l[1]}" r="11" fill="${n}" stroke="#fcfbf6" stroke-width="4"/><path d="M28 412H732" fill="none" stroke="#d9e1d3" stroke-width="6" stroke-linecap="round"/>${h}<g fill="#576851" font-family="Segoe UI,Arial,Apple SD Gothic Neo,Malgun Gothic,sans-serif" font-size="19"><text x="24" y="457">0 km</text><text x="736" y="457" text-anchor="end">${an(d)} km</text></g></svg>`;
    return { ...t, svg: u, src: "data:image/svg+xml;charset=utf-8," + encodeURIComponent(u) };
  }
  function ao(i, e = "en") {
    let t = eo(e), a = sn(i, e);
    return `<figure class="diary-route" data-no-translate><figcaption><span>${t.title}</span>${a?.moments.length ? `<small><i aria-hidden="true"></i>${t.moments}</small>` : ""}</figcaption>${a ? `<img class="diary-route-image" src="${an(a.src)}" alt="${t.alt}" width="760" height="480" loading="lazy">` : `<p class="diary-route-empty">${t.empty}</p>`}</figure>`;
  }
  var no = { lumi: [{ stars: 5, en: "Mori made an ordinary street feel like a little expedition.", ko: "모리 덕분에 평범한 골목이 작은 탐험길이 됐어요.", zh: "Mori 把普通的小巷变成了一场小探险。", name: "민서" }, { stars: 4, en: "I liked how excited Mori got about tiny things I usually miss.", ko: "늘 지나치던 작은 것에 모리가 신나 하는 게 좋았어요.", zh: "我喜欢 Mori 对平时忽略的小事兴奋起来的样子。", name: "haru" }, { stars: 3, en: "The questions were fun, but sometimes I wanted a quiet stretch.", ko: "질문은 재미있었지만 가끔은 조용히 달리고 싶었어요.", zh: "问题很有趣，但有时我也想安静地骑一会儿。", name: "Jae" }], bori: [{ stars: 5, en: "Popo talking about warm bread made our break feel like a tiny picnic.", ko: "포포의 따뜻한 빵 이야기에 잠깐의 휴식이 소풍처럼 느껴졌어요.", zh: "Popo 说起热面包，让短暂的休息像一场小野餐。", name: "소라" }, { stars: 4, en: "That little bread basket was the best company on my way to a café.", ko: "카페 가는 길에 작은 빵 바구니가 든든한 동행이었어요.", zh: "去咖啡馆的路上，那个小面包篮是很可爱的陪伴。", name: "bread.walk" }, { stars: 3, en: "Cute, but I was already full and the food talk kept coming.", ko: "귀엽지만 이미 배부른데 먹는 이야기가 계속됐어요.", zh: "很可爱，可我已经饱了，话题还是一直绕着吃的。", name: "유진" }], mori: [{ stars: 5, en: "Lulu helped me notice the breeze instead of watching my speed.", ko: "루루와 함께하니 속도보다 바람이 먼저 느껴졌어요.", zh: "和 Lulu 一起，先感受到的是风，而不是速度。", name: "연두" }, { stars: 4, en: "A quiet companion for a slow ride by the river.", ko: "강변을 천천히 달릴 때 잘 어울리는 조용한 친구예요.", zh: "沿河慢慢骑时，它是个很合拍的安静伙伴。", name: "slow.sunday" }, { stars: 3, en: "The calm mood was nice, but I wished Lulu had a little more to say.", ko: "차분해서 좋았지만 루루가 조금 더 말해줬으면 했어요.", zh: "悠闲的氛围不错，不过希望 Lulu 能多说一点。", name: "지우" }] }, so = { en: { tag: "A little trace left with this bicycle", sample: "Preset notes", rider: "Rider", rating: (i) => `${i} out of 5 stars` }, ko: { tag: "이 자전거에 남은 작은 여운", sample: "미리 작성한 글", rider: "라이더", rating: (i) => `별점 5점 중 ${i}점` }, zh: { tag: "留在这辆车上的一点余韵", sample: "预设留言", rider: "骑行者", rating: (i) => `评分 ${i} / 5` } };
  function ta(i, e = "en") {
    let t = Object.hasOwn(so, e) ? e : "en", a = so[t], n = no[i] || no.lumi;
    return `<div class="rider-reviews-heading"><small>${a.sample}</small></div><ul class="rider-reviews">${n.map((s, o) => `<li><div class="rider-review-meta"><span>${s.name}</span><span class="rider-review-stars" role="img" aria-label="${a.rating(s.stars)}"><span aria-hidden="true">${"★".repeat(s.stars)}<span class="empty-stars">${"☆".repeat(5 - s.stars)}</span></span></span></div><p>${s[t]}</p></li>`).join("")}</ul>`;
  }
  var Ct = ["lumi", "mori", "bori"];
  var ia = { wind: ["바람", "the wind", "风"], water: ["물결", "water", "水波"], trees: ["나무", "trees", "树木"], light: ["빛", "light", "光"], food: ["간식", "a snack", "点心"], discovery: ["작은 발견", "a little discovery", "小小发现"], quiet: ["고요함", "quiet", "安静"], together: ["함께한 시간", "time together", "相伴的时光"], moment: ["어떤 순간", "a moment", "一个瞬间"] };
  function on(i, e, t = "en") {
    let a = ia[e] || ia.moment, n = t === "ko" ? { lumi: "오늘은 어떤 작은 발견이 기다릴까.", mori: "그 여운을 품고, 오늘은 너와 천천히 함께할게.", bori: "나는 그 이야기를 작은 간식처럼 아껴 두고 있어." } : { lumi: "I wonder what little discovery today will bring.", mori: "I can carry that thought quietly alongside you.", bori: "I keep that story like a little treat for the road." };
    return (t === "ko" ? `누군가 이 자전거에 ${a[0]}에 관한 한마디를 남겼어. ` : `Someone left this bicycle a thought about ${a[1]}. `) + (n[i] || n.lumi);
  }
  var ti = { ko: { tag: "이 자전거에 남은 작은 여운", empty: "아직 남겨진 이야기가 없어. 우리의 첫 순간은 어떤 모습일까?", loading: "이 자전거의 이야기를 기다리고 있어요…", unavailable: "지금은 자전거의 기억을 불러올 수 없어요. 우리의 기록은 이 기기에 남길 수 있어요.", question: "오늘의 무엇을 기억해 둘까?", hint: "풍경 하나, 느낌 하나. 나에게 맡기고 싶은 한마디가 있으면 남겨줘.", placeholder: "예: 강바람 덕분에 마음이 가벼워졌어.", consent: "이 문장을 공개하고, 같은 QR을 여는 다음 사람에게 보여줘도 좋아요.", share: "이 자전거에 한마디 남기기", saved: "이 자전거에 남겼어요. 다음 만남으로 이어질 거예요.", saving: "한마디를 맡기는 중…", required: "공유할 한마디와 공개 동의를 확인해주세요.", failed: "공유 완료를 확인하지 못했어요. 내용을 간직한 채 다시 시도할 수 있어요.", contact: "연락처나 링크 대신, 짧은 느낌만 남겨주세요.", privacy: "선택한 문장만 서버에 공개 저장해요. 사진·대화·경로는 보내지 않아요. 자전거별 최근 12개, 최대 30일 보관. 이 브라우저에서 철회할 수 있어요. 이 데모의 QR 3개는 자전거 3대에 대응해요.", own: "내가 맡긴 한마디", forget: "공유 철회", forgot: "공유를 철회했어요.", localFail: "철회 정보를 이 브라우저에 저장하지 못해 공유하지 않았어요.", quoted: "이전 방문자가 남긴 말 · 사실 확인되지 않은 이야기", farewell: "오늘의 무엇을 기억해 둘까? 원한다면, 멈춘 뒤 한마디를 남겨줘. 나는 이 자전거에서 다음 만남을 기다릴게." }, en: { tag: "A little trace left with this bicycle", empty: "No story has been left here yet. What might our first moment be?", loading: "Listening for this bicycle’s story…", unavailable: "This bicycle’s memory is unavailable for now. You can still keep our journey on this device.", question: "What would you like me to remember?", hint: "A sight, a feeling. Leave me a little thought, only if you want to.", placeholder: "For example: The river breeze helped me feel lighter.", consent: "Make this sentence public to the next person opening this same QR.", share: "Leave a thought with this bicycle", saved: "Your thought stays with this bicycle, ready for another meeting.", saving: "Leaving your thought…", required: "Add a short thought and choose to share it publicly.", failed: "Your thought has not been confirmed as shared. It is still here; you can retry.", contact: "Leave a feeling without contact details or links.", privacy: "Only your chosen sentence is stored publicly on the server. Photos, chats and routes are not sent. Up to 12 thoughts per bicycle, for 30 days. Withdraw from this browser. These three demo QR codes represent three bicycles.", own: "Thoughts I left here", forget: "Withdraw sharing", forgot: "Sharing withdrawn.", localFail: "Sharing stopped because withdrawal details could not be saved in this browser.", quoted: "A previous visitor’s words · an unverified story", farewell: "What would you like me to remember? Once you have stopped, you can leave a little thought if you like. I will wait here in this bicycle for our next meeting." }, zh: { tag: "留在这辆车上的一点余韵", empty: "这里还没有人留下故事。我们的第一个瞬间，会是什么样？", loading: "正在听这辆自行车的故事…", unavailable: "暂时无法读取自行车的记忆。仍然可以把旅程保存在本机。", question: "今天有什么，你想让我记住？", hint: "一处风景，一点感受。愿意的话，留一句话让我带着走。", placeholder: "例如：河边的风，让我的心情轻了一点。", consent: "我同意公开这句话，让下一位打开同一个二维码的人看到。", share: "把一句话留在这辆车上", saved: "这句话留在车上了，会陪它迎接下一次相遇。", saving: "正在留下这句话…", required: "请填写短句，并勾选同意公开。", failed: "尚未确认分享成功，文字还在，可以重试。", contact: "请留下感受，不要包含联系方式或链接。", privacy: "仅选中的短句会公开存到服务器，不发送照片、对话或路线。每辆车保留最近12条、最多30天，可在本浏览器撤回。这三个演示二维码分别代表三辆车。", own: "我留在这里的话", forget: "撤回分享", forgot: "已撤回分享。", localFail: "本浏览器无法保存撤回凭据，因此没有分享。", quoted: "上一位访客留下的话 · 未经事实核实的故事", farewell: "What would you like me to remember? Once you have stopped, you can leave a little thought if you like. I will wait here in this bicycle for our next meeting." } };
  var qe = (i) => String(i ?? "").replace(/[&<>"']/g, (e) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[e]), oo = "velo-soul-owned-memories-v1", aa = class {
    constructor({ document: e = globalThis.document, storage: t, fetchImpl: a = Q, getLanguage: n = () => "en", getVoice: s = () => "en", canSpeak: o = () => false, speak: r = () => false } = {}) {
      Object.assign(this, { document: e, storage: t, fetchImpl: a, getLanguage: n, getVoice: s, canSpeak: o, speak: r }), this.bike = "lumi", this.state = "loading", this.epoch = 0, this.spoken = /* @__PURE__ */ new Set(), this.busy = false, this.status = "", this.owned = [];
      try {
        this.storage ?? (this.storage = globalThis.localStorage), this.owned = JSON.parse(this.storage.getItem(oo) || "[]").filter((l) => l && Ct.includes(l.bike) && typeof l.token == "string" && typeof l.id == "string" && Date.now() - l.at < 30 * 864e5).slice(-36);
      } catch {
      }
    }
    copy() {
      return ti[this.getLanguage()] || ti.en;
    }
    markup(e) {
      return `<section class="bike-memory ${e}" data-bike-memory="${e}" data-no-translate aria-label="${qe(this.copy().tag)}"></section>`;
    }
    async select(e) {
      this.bike = e, this.memory = null, this.state = "loading", this.status = "";
      let t = ++this.epoch;
      this.controller?.abort();
      let a = new AbortController();
      this.controller = a;
      let n = setTimeout(() => a.abort(), 6e3);
      this.render();
      try {
        let s = await this.fetchImpl("/api/bike-memory?bike=" + e, { signal: a.signal }), o = await s.json();
        if (t !== this.epoch) return;
        if (!s.ok || o.available !== true) throw Error("unavailable");
        let r = o.memory;
        this.memory = r && r.bike === e && typeof r.text == "string" && Object.hasOwn(ia, r.theme) ? r : null, this.state = "ready";
      } catch {
        t === this.epoch && (this.state = "unavailable");
      } finally {
        clearTimeout(n), t === this.epoch && this.render();
      }
    }
    render() {
      let e = this.copy();
      for (let t of this.document.querySelectorAll("[data-bike-memory]")) {
        let a = t.querySelector("[data-memory-text]")?.value || "", n = t.querySelector("[data-memory-consent]")?.checked || false, s = this.owned.filter((r) => r.bike === this.bike), o = t.dataset.bikeMemory === "farewell" ? `<h2>${e.question}</h2><p>${e.hint}</p><label class="sr-only" for="bikeMemoryText">${e.question}</label><textarea id="bikeMemoryText" data-memory-text rows="3" maxlength="120" placeholder="${qe(e.placeholder)}">${qe(a)}</textarea><label class="memory-consent"><input type="checkbox" data-memory-consent ${n ? "checked" : ""}> <span>${e.consent}</span></label><button class="secondary" data-memory-share ${this.busy || this.state !== "ready" ? "disabled" : ""}>${this.busy ? e.saving : e.share}</button><p class="small memory-status" role="status">${qe(e[this.status] || (this.state === "unavailable" ? e.unavailable : ""))}</p><details><summary>${e.tag}</summary><p class="small">${e.privacy}</p></details>` : t.dataset.bikeMemory === "welcome" ? ta(this.bike, this.getLanguage()) : `<span class="eyebrow">${e.tag}</span><p class="memory-whisper">${qe(this.state === "loading" ? e.loading : this.state === "unavailable" ? e.unavailable : this.memory ? on(this.bike, this.memory.theme, this.getLanguage()) : e.empty)}</p>${this.memory ? `<blockquote>“${qe(this.memory.text)}”</blockquote><small>${e.quoted}</small>` : ""}`;
        t.innerHTML = o + (t.dataset.bikeMemory === "welcome" && this.status ? `<p class="small" role="status">${qe(e[this.status] || "")}</p>` : "") + (s.length ? `<details class="memory-owned"><summary>${e.own} · ${s.length}</summary>${s.map((r) => `<div><p>${qe(r.text)}</p><button class="text-button" data-memory-forget="${qe(r.id)}" ${this.busy ? "disabled" : ""}>${e.forget}</button></div>`).join("")}</details>` : "");
      }
    }
    persist(e) {
      this.storage.setItem(oo, JSON.stringify(e)), this.owned = e;
    }
    async share() {
      if (this.busy) return;
      let e = this.document.querySelector("[data-memory-text]")?.value.trim(), t = this.document.querySelector("[data-memory-consent]")?.checked;
      if (!e || !t) {
        this.status = "required", this.render();
        return;
      }
      let a = this.bike, n = this.epoch, s = this.owned.find((o) => o.bike === a && o.text === e && o.pending);
      if (!s) {
        let o = crypto.getRandomValues(new Uint8Array(32));
        s = { bike: a, id: crypto.randomUUID(), token: Array.from(o, (r) => r.toString(16).padStart(2, "0")).join(""), text: e, at: Date.now(), pending: true };
        try {
          this.persist([...this.owned, s].slice(-36));
        } catch {
          this.status = "localFail", this.render();
          return;
        }
      }
      this.busy = true, this.status = "", this.render();
      try {
        let o = await this.fetchImpl("/api/bike-memory", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...s, consent: true }), signal: AbortSignal.timeout(8e3) }), r = await o.json();
        if (!o.ok) throw Error(r.error);
        if (r.memory?.id !== s.id) throw Error("invalid_response");
        s.pending = false;
        try {
          this.persist(this.owned);
        } catch {
        }
        if (n === this.epoch) {
          this.memory = r.memory, this.status = "saved";
          let l = this.document.querySelector("[data-memory-text]");
          l && (l.value = "");
          let c = this.document.querySelector("[data-memory-consent]");
          c && (c.checked = false);
        }
      } catch (o) {
        n === this.epoch && (this.status = o.message === "memory_contact" ? "contact" : "failed");
      } finally {
        this.busy = false, this.render();
      }
    }
    async forget(e) {
      if (this.busy) return;
      let t = this.owned.find((a) => a.id === e);
      if (t) {
        this.busy = true, this.render();
        try {
          if (!(await this.fetchImpl("/api/bike-memory", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify(t), signal: AbortSignal.timeout(8e3) })).ok) throw Error();
          try {
            this.persist(this.owned.filter((n) => n.id !== e));
          } catch {
            this.owned = this.owned.filter((n) => n.id !== e);
          }
          await this.select(this.bike), this.status = "forgot";
        } catch {
          this.status = "failed";
        } finally {
          this.busy = false, this.render();
        }
      }
    }
    flush() {
      if (!this.memory || this.spoken.has(this.bike) || !this.canSpeak()) return false;
      let e = on(this.bike, this.memory.theme, this.getVoice());
      return this.speak(e, this.getVoice()) ? (this.spoken.add(this.bike), true) : false;
    }
  };
  var ro = "velo-soul-review-profile-v1", J = (i) => String(i ?? "").replace(/[&<>"']/g, (e) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[e]), ii = { en: { title: "Rider reviews", empty: "Leave the first little trace.", loading: "Loading rider reviews…", unavailable: "Reviews could not load.", retry: "Try again", write: "Leave a review", edit: "Edit your review", name: "Your name", nameHint: "Saved on this device. You can change it.", rating: "Your rating", stars: (i) => `${i} out of 5 stars`, text: "Your review", placeholder: "What was it like riding together?", notice: "Your name, rating and review will be public for up to 30 days. Avoid personal information.", post: "Post review", update: "Update review", cancel: "Cancel", remove: "Delete my review", saving: "Posting…", saved: "Your review is now shared.", deleted: "Your review was deleted.", failed: "Could not save. Your words are still here; try again.", required: "Add a name, a rating and a review.", contact: "Please leave out links, email addresses and phone numbers.", localFail: "Allow local storage to post and manage your review on this device.", rate: "Too many reviews just now. Please try again later.", you: "You", more: "More reviews" }, ko: { title: "라이더 후기", empty: "첫 여운을 남겨주세요.", loading: "라이더 후기를 불러오는 중…", unavailable: "후기를 불러오지 못했어요.", retry: "다시 시도", write: "후기 남기기", edit: "내 후기 수정", name: "닉네임", nameHint: "이 기기에 저장돼요. 자유롭게 바꿀 수 있어요.", rating: "별점", stars: (i) => `별점 5점 중 ${i}점`, text: "나의 후기", placeholder: "함께 달린 시간은 어땠나요?", notice: "닉네임, 별점과 후기는 최대 30일간 공개돼요. 개인정보는 적지 마세요.", post: "후기 게시", update: "후기 수정", cancel: "취소", remove: "내 후기 삭제", saving: "게시 중…", saved: "후기를 공유했어요.", deleted: "후기를 삭제했어요.", failed: "저장하지 못했어요. 작성한 내용은 그대로예요. 다시 시도해주세요.", required: "닉네임, 별점과 후기를 입력해주세요.", contact: "링크, 이메일과 전화번호는 빼주세요.", localFail: "후기 게시와 관리를 위해 이 기기의 저장소를 허용해주세요.", rate: "잠시 후 다시 시도해주세요.", you: "나", more: "후기 더 보기" }, zh: { title: "游客评论", empty: "留下第一份感受吧。", loading: "正在读取游客评论…", unavailable: "评论暂时无法加载。", retry: "重试", write: "写一条评论", edit: "编辑我的评论", name: "你的昵称", nameHint: "保存在这台设备上，可以自行修改。", rating: "你的评分", stars: (i) => `评分 ${i} / 5`, text: "你的评论", placeholder: "和它一起骑行，感觉怎么样？", notice: "昵称、星级和评论将公开显示，最多保留30天。请勿填写个人隐私。", post: "发表评论", update: "更新评论", cancel: "取消", remove: "删除我的评论", saving: "正在发布…", saved: "评论已发布。", deleted: "评论已删除。", failed: "暂时未能保存，内容已保留，请重试。", required: "请填写昵称、星级和评论。", contact: "请去掉链接、邮箱和电话号码。", localFail: "请允许本机存储，以便发布并管理自己的评论。", rate: "评论提交较频繁，请稍后再试。", you: "你", more: "更多评论" } };
  Object.assign(ii.en, { random: "Random nickname", saveName: "Save name", nameHint: "Save to update your earlier comments and replies on this device.", nameSaved: "Your name is updated on all your comments and replies.", nameFailed: "Name not synced. Save your name to try again.", nameRequired: "Enter a nickname of up to 24 characters.", reply: "Reply", replyText: "Your reply", replyPlaceholder: "Add to the conversation…", postReply: "Post reply", editReply: "Edit", updateReply: "Save reply", removeReply: "Delete", replySaved: "Reply posted.", replyDeleted: "Reply deleted.", replyRequired: "Enter a nickname and a reply.", replyingTo: (i) => "Replying to " + i, viewReplies: (i) => "View replies (" + i + ")", hideReplies: "Hide replies", noReplies: "No replies yet.", missing: "This comment is no longer available. Refresh the reviews.", full: "This conversation has reached its reply limit.", notice: "Your name and posts are public for up to 30 days. Replies disappear with the original review. Avoid personal information." });
  Object.assign(ii.ko, { random: "랜덤 닉네임", saveName: "닉네임 저장", nameHint: "저장하면 이 기기에서 쓴 이전 후기와 답글에도 반영돼요.", nameSaved: "내 후기와 답글의 닉네임을 모두 바꿨어요.", nameFailed: "닉네임을 동기화하지 못했어요. 다시 저장해주세요.", nameRequired: "닉네임은 24자 이내로 입력해주세요.", reply: "답글", replyText: "나의 답글", replyPlaceholder: "이야기를 이어주세요…", postReply: "답글 게시", editReply: "수정", updateReply: "답글 저장", removeReply: "삭제", replySaved: "답글을 게시했어요.", replyDeleted: "답글을 삭제했어요.", replyRequired: "닉네임과 답글을 입력해주세요.", replyingTo: (i) => i + " 님에게 답글", viewReplies: (i) => "답글 " + i + "개 보기", hideReplies: "답글 숨기기", noReplies: "아직 답글이 없어요.", missing: "이 글은 더 이상 볼 수 없어요. 후기를 새로 불러와주세요.", full: "이 대화의 답글 수가 한도에 도달했어요.", notice: "닉네임과 글은 최대 30일간 공개돼요. 원래 후기가 삭제되면 답글도 사라져요. 개인정보는 적지 마세요." });
  Object.assign(ii.zh, { random: "随机昵称", saveName: "保存昵称", nameHint: "保存后，本机以前发表的评论和回复会同步改名。", nameSaved: "自己所有评论和回复的昵称已同步修改。", nameFailed: "昵称还未同步，请点保存昵称重试。", nameRequired: "请输入24字以内的昵称。", reply: "回复", replyText: "你的回复", replyPlaceholder: "接着聊两句…", postReply: "发布回复", editReply: "编辑", updateReply: "保存回复", removeReply: "删除", replySaved: "回复已发布。", replyDeleted: "回复已删除。", replyRequired: "请填写昵称和回复内容。", replyingTo: (i) => "回复 " + i, viewReplies: (i) => "查看 " + i + " 条回复", hideReplies: "收起回复", noReplies: "还没有回复。", missing: "这条评论已不存在，请刷新评论。", full: "这条评论的回复数量已达上限。", notice: "昵称和内容将公开显示，最多保留30天。原评论删除时，其下回复也会移除。请勿填写个人隐私。" });
  var lo = { en: [["Little", "Sunny", "Quiet", "Wandering", "River", "Silver", "Mellow", "Evening", "Morning", "Maple", "Gentle", "Sleepy", "April", "Autumn", "Happy", "Golden"], ["Willow", "Cloud", "Fern", "Pebble", "Robin", "Clover", "Moon", "Breeze", "Cedar", "Otter", "Sparrow", "Acorn", "Moss", "Daisy", "Leaf", "Peach"]], ko: [["작은", "느린", "노란", "초록", "고요한", "산책하는", "웃는", "잠든", "봄날의", "가벼운", "느긋한", "반짝이는", "동네", "새벽", "포근한", "바람난"], ["구름", "달", "바람", "나무", "클로버", "고양이", "참새", "조약돌", "수달", "새싹", "복숭아", "민들레", "단풍", "햇살", "솔방울", "숲"]], zh: [["散步的", "慢悠悠的", "微笑的", "河边的", "晒太阳的", "听风的", "贪睡的", "旅行的", "春天的", "安静的", "清晨的", "轻快的", "雨后的", "午后的", "转角的", "傍晚的"], ["云朵", "小猫", "月亮", "叶子", "小熊", "橘子", "麻雀", "石头", "水獭", "桃子", "松果", "微风", "小鹿", "苔藓", "雏菊", "枫叶"]] }, hn = (i) => typeof i == "string" && /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(i), co = (i) => typeof i == "string" && /^[a-f0-9]{64}$/.test(i), ho = (i, e) => i && hn(i.id) && i.bike === e && typeof i.nickname == "string" && i.nickname.length <= 48 && typeof i.text == "string" && i.text.length <= 560 && Number.isFinite(i.createdAt), rn = (i, e) => ho(i, e) && Number.isInteger(i.rating) && i.rating >= 1 && i.rating <= 5, ln = (i, e, t) => ho(i, e) && i.parentId === t && hn(t) && (i.replyToId == null || hn(i.replyToId)), cn = ({ id: i, bike: e, token: t }) => ({ id: i, bike: e, token: t }), na = class {
    constructor({ document: e = globalThis.document, storage: t, fetchImpl: a = Q, getLanguage: n = () => "en", crypto: s = globalThis.crypto } = {}) {
      Object.assign(this, { document: e, storage: t, fetchImpl: a, getLanguage: n, crypto: s }), this.bike = null, this.epoch = 0, this.reviews = [], this.state = "loading", this.open = false, this.busy = false, this.status = "", this.limit = 5, this.drafts = /* @__PURE__ */ new Map(), this.threads = /* @__PURE__ */ new Map(), this.expanded = /* @__PURE__ */ new Set(), this.replyDrafts = /* @__PURE__ */ new Map(), this.replyForm = null, this.onInput = (o) => {
        let r = o.target.closest?.("[data-review-form]");
        if (!r || this.busy) return;
        let l = r.dataset?.reviewForm === "reply" ? this.replyDraft() : this.draft();
        if (l && (o.target.name === "nickname" && this.setName(o.target.value), o.target.name === "text" && (l.text = o.target.value), o.target.name === "rating")) {
          l.rating = Number(o.target.value);
          for (let c of this.document.querySelectorAll("[data-review-star]")) c.textContent = Number(c.dataset.reviewStar) <= l.rating ? "★" : "☆";
        }
      }, this.onSubmit = (o) => {
        o.target.matches?.("[data-review-form]") && (o.preventDefault(), o.target.dataset.reviewForm === "reply" ? this.submitReply() : this.submit());
      }, this.onClick = (o) => {
        let r = o.target.closest?.("[data-review-action]");
        if (!r || this.busy) return;
        let { reviewAction: l, parent: c, replyId: h } = r.dataset;
        l === "retry" && this.load(), l === "more" && (this.limit += 5, this.render()), l === "open" && (this.open = true, this.replyForm = null, this.status = "", this.render()), l === "cancel" && (this.open = false, this.replyForm = null, this.status = "", this.render()), l === "random" && (this.setName(this.randomName(this.profile.nickname)), this.render()), l === "save-name" && this.rename(), l === "edit-name" && (this.nameEditor = !this.nameEditor, this.render()), l === "delete" && this.remove(), l === "toggle-replies" && (this.expanded.has(c) ? (this.expanded.delete(c), this.replyForm?.parentId === c && (this.replyForm = null), this.render()) : (this.expanded.add(c), this.loadReplies(c))), l === "retry-replies" && this.loadReplies(c), l === "reply" && this.startReply(c, h), l === "edit-reply" && this.startReply(c, null, h), l === "delete-reply" && this.removeReply(h);
      }, e.addEventListener("input", this.onInput), e.addEventListener("change", this.onInput), e.addEventListener("submit", this.onSubmit), e.addEventListener("click", this.onClick);
    }
    copy() {
      return ii[this.getLanguage()] || ii.en;
    }
    token() {
      return Array.from(this.crypto.getRandomValues(new Uint8Array(32)), (e) => e.toString(16).padStart(2, "0")).join("");
    }
    randomName(e = "") {
      let t = lo[this.getLanguage()] || lo.en, a = this.crypto.getRandomValues(new Uint8Array(2)), n = this.getLanguage() === "zh" ? "" : " ", s = t[0][a[0] % t[0].length], o = a[1] % t[1].length;
      return s + n + t[1][o] === e && (o = (o + 1) % t[1].length), s + n + t[1][o];
    }
    ensureProfile() {
      if (this.profile) return;
      let e;
      try {
        this.storage ?? (this.storage = globalThis.localStorage), e = JSON.parse(this.storage.getItem(ro) || "null");
      } catch {
      }
      let t = typeof e?.nickname == "string" && e.nickname.trim() && e.nickname.length <= 48 ? e.nickname : this.randomName(), a = {}, n = {}, s = (o) => Date.now() - o.createdAt < 30 * 864e5 && co(o.token);
      for (let o of Ct) {
        let r = e?.owned?.[o];
        rn(r, o) && s(r) && (a[o] = r);
      }
      for (let o of Object.values(e?.ownedReplies || {}).slice(-500)) Ct.includes(o?.bike) && ln(o, o.bike, o.parentId) && s(o) && (n[o.id] = o);
      this.profile = { nickname: t, owned: a, ownedReplies: n, authorToken: co(e?.authorToken) ? e.authorToken : this.token(), confirmedName: e?.confirmedName || "", remoteIdentity: e?.remoteIdentity === true };
      try {
        this.persist();
      } catch {
      }
    }
    persist() {
      this.storage.setItem(ro, JSON.stringify(this.profile));
    }
    setName(e) {
      this.ensureProfile(), this.profile.nickname = e;
      for (let t of this.drafts.values()) t.nickname = e;
      try {
        this.persist();
      } catch {
      }
    }
    draft() {
      if (this.ensureProfile(), !this.drafts.has(this.bike)) {
        let e = this.profile.owned[this.bike];
        this.drafts.set(this.bike, { nickname: this.profile.nickname, text: e?.text || "", rating: e?.rating || 0 });
      }
      return this.drafts.get(this.bike);
    }
    markup(e = "welcome") {
      return '<section class="bike-memory rider-review-section ' + e + '" data-rider-reviews="' + e + '" data-no-translate aria-label="' + J(this.copy().title) + '"></section>';
    }
    select(e) {
      if (Ct.includes(e)) return this.ensureProfile(), this.bike = e, this.open = false, this.replyForm = null, this.limit = 5, this.status = "", this.reviews = [], this.expanded.clear(), this.load();
    }
    async request(e, t = {}) {
      let a = new AbortController(), n = setTimeout(() => a.abort(), 8e3);
      t.method && (this.writeController = a);
      try {
        let s = await this.fetchImpl(e, { ...t, signal: t.signal || a.signal }), o = await s.json();
        if (!s.ok) throw Error(o.error);
        return o;
      } finally {
        clearTimeout(n);
      }
    }
    write(e, t, a = "POST") {
      return this.request(e, { method: a, headers: { "Content-Type": "application/json" }, body: JSON.stringify(t) });
    }
    async load() {
      let e = this.bike, t = ++this.epoch;
      this.controller?.abort();
      let a = new AbortController();
      this.controller = a;
      let n = setTimeout(() => a.abort(), 8e3);
      this.state = "loading", this.render();
      try {
        let s = await this.request("/api/bike-reviews?bike=" + e, { signal: a.signal });
        if (t !== this.epoch) return;
        if (s.available !== true || !Array.isArray(s.reviews)) throw Error();
        this.reviews = s.reviews.filter((o) => rn(o, e)).slice(0, 50), this.state = "ready";
      } catch {
        t === this.epoch && (this.state = "unavailable");
      } finally {
        clearTimeout(n), t === this.epoch && this.render();
      }
    }
    async loadReplies(e) {
      let t = this.bike;
      if (!this.reviews.some((r) => r.id === e)) return;
      let a = this.threads.get(e) || { rows: [], version: 0 };
      this.threads.set(e, a), a.controller?.abort();
      let n = ++a.version, s = new AbortController();
      a.controller = s, a.state = "loading", this.render();
      let o = setTimeout(() => s.abort(), 8e3);
      try {
        let r = await this.request("/api/bike-reviews/replies?bike=" + t + "&id=" + e, { signal: s.signal });
        if (a.version !== n) return;
        if (r.available !== true || !Array.isArray(r.replies)) throw Error();
        a.rows = r.replies.filter((c) => ln(c, t, e)).slice(0, 50), a.state = "ready";
        for (let c of a.rows) this.profile.ownedReplies[c.id] && Object.assign(this.profile.ownedReplies[c.id], c, { pending: false });
        try {
          this.persist();
        } catch {
        }
        let l = this.reviews.find((c) => c.id === e);
        l && (l.replyCount = a.rows.length);
      } catch {
        a.version === n && (a.state = "unavailable");
      } finally {
        clearTimeout(o), this.bike === t && a.version === n && this.render();
      }
    }
    begin() {
      this.busy = true, this.status = "", this.controller?.abort(), ++this.epoch, this.state === "loading" && (this.state = "unavailable");
      for (let e of this.threads.values()) e.controller?.abort(), ++e.version, e.state === "loading" && (e.state = "unavailable");
      return this.render(), this.epoch;
    }
    async syncName() {
      let e = this.profile.nickname.trim();
      if (!e || [...e].length > 24) throw Error("invalid_name");
      try {
        this.persist();
      } catch {
        throw Error("local_storage");
      }
      let t = Object.values(this.profile.owned), a = this.profile.remoteIdentity || t.length || Object.keys(this.profile.ownedReplies).length, n = e;
      if (a) {
        let r = await this.write("/api/bike-reviews/nickname", { authorToken: this.profile.authorToken, nickname: e, proofs: t.map(cn) });
        if (typeof r.nickname != "string" || !r.nickname.trim() || [...r.nickname].length > 24) throw Error("invalid_response");
        n = r.nickname;
      }
      this.profile.nickname = n, this.profile.confirmedName = n;
      for (let r of this.drafts.values()) r.nickname = n;
      for (let r of [...t, ...Object.values(this.profile.ownedReplies)]) r.nickname = n;
      let s = new Set(t.map((r) => r.id)), o = new Set(Object.keys(this.profile.ownedReplies));
      for (let r of this.reviews) s.has(r.id) && (r.nickname = n);
      for (let r of this.threads.values()) for (let l of r.rows) o.has(l.id) && (l.nickname = n), o.has(l.replyToId) && (l.replyToNickname = n);
      try {
        this.persist();
      } catch {
        throw Error("local_storage");
      }
      return n;
    }
    async rename() {
      if (!this.busy) {
        this.ensureProfile(), this.begin();
        try {
          await this.syncName(), this.status = "nameSaved";
        } catch (e) {
          this.status = e.message === "invalid_name" ? "nameRequired" : e.message === "local_storage" ? "localFail" : e.message === "review_contact" ? "contact" : e.message === "rate_limited" ? "rate" : "nameFailed";
        } finally {
          this.busy = false, this.render();
        }
      }
    }
    nameMarkup() {
      let e = this.copy(), t = this.busy ? "disabled" : "";
      return '<div class="review-name-control"><label>' + e.name + '<input name="nickname" autocomplete="nickname" maxlength="24" required value="' + J(this.profile.nickname) + '" ' + t + '></label><button type="button" class="review-random" data-review-action="random" aria-label="' + e.random + '" title="' + e.random + '" ' + t + '><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 7h3c5 0 7 10 12 10h3M3 17h3c2 0 3-2 4-4m4-2c1-2 2-4 4-4h3m-4-4 4 4-4 4m0 2 4 4-4 4"/></svg></button></div><div class="review-name-hint"><small>' + e.nameHint + '</small><button type="button" class="text-button" data-review-action="save-name" ' + t + ">" + e.saveName + "</button></div>";
    }
    formMarkup(e = false) {
      let t = this.copy(), a = e ? this.replyDraft() : this.draft(), n = this.busy ? "disabled" : "", s = this.profile.owned[this.bike];
      if (!a) return "";
      let o = e ? t.replyText : t.text, r = e ? t.replyPlaceholder : t.placeholder, l = e ? "" : "<fieldset " + n + "><legend>" + t.rating + '</legend><div class="review-rating">' + [1, 2, 3, 4, 5].map((h) => '<label><input type="radio" name="rating" value="' + h + '" aria-label="' + t.stars(h) + '" ' + (a.rating === h ? "checked" : "") + ' required><span data-review-star="' + h + '" aria-hidden="true">' + (h <= a.rating ? "★" : "☆") + "</span></label>").join("") + "</div></fieldset>", c = e ? this.replyForm.editId ? t.updateReply : t.postReply : s && !s.pending ? t.update : t.post;
      return e ? '<form data-review-form="reply" class="review-form reply-form"><div class="reply-composer-heading"><span>' + J(t.replyingTo(this.replyForm.targetName)) + "</span>" + this.action("cancel", t.cancel) + '</div><label class="sr-only" for="reply-text">' + t.replyText + '</label><div class="reply-composer-row"><textarea id="reply-text" name="text" maxlength="280" rows="2" required placeholder="' + J(t.replyPlaceholder) + '" ' + n + ">" + J(a.text) + '</textarea><button class="reply-send" type="submit" aria-label="' + c + '" title="' + c + '" ' + n + '><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m4 12 16-8-6 16-3-6-7-2Z M11 14l9-10"/></svg></button></div><div class="reply-identity"><span>' + J(this.profile.nickname) + "</span>" + this.action("edit-name", t.editReply) + "</div>" + (this.nameEditor ? this.nameMarkup() : "") + '<small class="review-disclosure">' + t.notice + "</small></form>" : '<form data-review-form="' + (e ? "reply" : "review") + '" class="review-form' + (e ? " reply-form" : "") + '">' + (e ? '<p class="reply-target">' + J(t.replyingTo(this.replyForm.targetName)) + "</p>" : "") + this.nameMarkup() + l + "<label>" + o + '<textarea name="text" maxlength="280" rows="' + (e ? "2" : "3") + '" required placeholder="' + J(r) + '" ' + n + ">" + J(a.text) + '</textarea></label><small class="review-disclosure">' + t.notice + '</small><div class="review-form-actions"><button class="primary" type="submit" ' + n + ">" + (this.busy ? t.saving : c) + '</button><button class="text-button" type="button" data-review-action="cancel" ' + n + ">" + t.cancel + "</button></div></form>";
    }
    action(e, t, a = "", n = "", s = "") {
      return '<button type="button" class="text-button" data-review-action="' + e + '"' + (a ? ' data-parent="' + J(a) + '"' : "") + (n ? ' data-reply-id="' + J(n) + '"' : "") + " " + s + " " + (this.busy ? "disabled" : "") + ">" + t + "</button>";
    }
    threadMarkup(e) {
      let t = this.copy(), a = this.expanded.has(e.id), n = e.replyCount || 0, s = '<div class="review-conversation-actions">' + this.action("reply", t.reply, e.id) + (n || a ? this.action("toggle-replies", a ? t.hideReplies : t.viewReplies(n), e.id, "", 'aria-expanded="' + a + '"') : "") + "</div>";
      if (!a) return s;
      let o = this.threads.get(e.id);
      return s += '<div class="review-thread">', !o || o.state === "loading" ? s += '<p class="review-empty" role="status">' + t.loading + "</p>" : o.state === "unavailable" ? s += '<p class="review-empty">' + t.unavailable + "</p>" + this.action("retry-replies", t.retry, e.id) : s += '<ul class="review-replies">' + o.rows.map((r) => '<li><div class="reply-byline"><span class="review-avatar" aria-hidden="true">' + J([...r.nickname][0] || "·") + '</span><span class="review-author">' + J(r.nickname) + (this.profile.ownedReplies[r.id] ? " <small>· " + t.you + "</small>" : "") + "</span></div><p>" + (r.replyToNickname ? '<span class="reply-mention">@' + J(r.replyToNickname) + "</span> " : "") + J(r.text) + '</p><div class="review-conversation-actions">' + this.action("reply", t.reply, e.id, r.id) + (this.profile.ownedReplies[r.id] ? this.action("edit-reply", t.editReply, e.id, r.id) + this.action("delete-reply", t.removeReply, e.id, r.id) : "") + "</div></li>").join("") + "</ul>", this.replyForm?.parentId === e.id && (s += this.formMarkup(true)), s + "</div>";
    }
    render() {
      if (!this.bike) return;
      let e = this.copy(), t = this.profile.owned[this.bike];
      this.draft();
      for (let a of this.document.querySelectorAll("[data-rider-reviews]")) {
        let n = a.contains(this.document.activeElement) ? this.document.activeElement : null, s = n?.name, o = n?.type !== "radio" ? [n?.selectionStart, n?.selectionEnd] : null, r = "";
        a.dataset.riderReviews === "welcome" && (this.state === "ready" ? r = this.reviews.length ? '<ul class="rider-reviews real-reviews">' + this.reviews.slice(0, this.limit).map((c) => '<li class="review-root"><span class="review-avatar" aria-hidden="true">' + J([...c.nickname][0] || "·") + '</span><div class="review-root-content"><div class="rider-review-meta"><span class="review-author">' + J(c.nickname) + (c.id === t?.id ? " <small>· " + e.you + "</small>" : "") + '</span><span class="rider-review-stars" role="img" aria-label="' + e.stars(c.rating) + '"><span aria-hidden="true">' + "★".repeat(c.rating) + '<span class="empty-stars">' + "☆".repeat(5 - c.rating) + "</span></span></span></div><p>" + J(c.text) + "</p>" + this.threadMarkup(c) + "</div></li>").join("") + "</ul>" + (this.reviews.length > this.limit ? this.action("more", e.more) : "") : '<p class="review-empty">' + e.empty + "</p>" : r = '<p class="review-empty" role="status">' + (this.state === "loading" ? e.loading : e.unavailable) + "</p>" + (this.state === "unavailable" ? this.action("retry", e.retry) : ""));
        let l = this.open ? this.formMarkup() : this.action("open", t && !t.pending ? e.edit : e.write);
        if (a.setAttribute?.("aria-label", e.title), a.innerHTML = '<div class="rider-reviews-heading"><span class="eyebrow">' + e.title + "</span></div>" + r + l + (t ? this.action("delete", e.remove) : "") + '<p class="small review-status" role="status">' + J(e[this.status] || "") + "</p>" + (a.dataset.riderReviews === "welcome" ? '<div class="sample-reviews">' + ta(this.bike, this.getLanguage()) + "</div>" : ""), s) {
          let c = a.querySelector('[name="' + s + '"]' + (n.type === "radio" ? '[value="' + n.value + '"]' : ""));
          c?.focus({ preventScroll: true }), o && o[0] != null && c?.setSelectionRange(...o);
        }
      }
    }
    error(e) {
      return { rate_limited: "rate", review_contact: "contact", invalid_review: "required", invalid_name: "nameRequired", local_storage: "localFail", review_missing: "missing", thread_full: "full" }[e.message] || "failed";
    }
    async submit() {
      if (this.busy) return;
      let e = this.bike, t = this.draft(), a = t.nickname.trim(), n = t.text.trim();
      if (!a || !n || [...a].length > 24 || [...n].length > 280 || ![1, 2, 3, 4, 5].includes(t.rating)) {
        this.status = "required", this.render();
        return;
      }
      this.setName(a);
      let s = this.begin();
      try {
        await this.syncName();
        let o = this.profile.owned[e], r = { ...o, id: o?.id || this.crypto.randomUUID(), token: o?.token || this.token(), bike: e, nickname: this.profile.nickname, text: n, rating: t.rating, createdAt: o?.createdAt || Date.now(), pending: true };
        this.profile.owned[e] = r;
        try {
          this.persist();
        } catch {
          throw o ? this.profile.owned[e] = o : delete this.profile.owned[e], Error("local_storage");
        }
        let l = await this.write("/api/bike-reviews", { ...r, authorToken: this.profile.authorToken, consent: true });
        if (!rn(l.review, e) || l.review.id !== r.id) throw Error("invalid_response");
        Object.assign(r, l.review, { pending: false }), this.profile.remoteIdentity = true;
        try {
          this.persist();
        } catch {
        }
        this.bike === e && s === this.epoch && (this.reviews = [l.review, ...this.reviews.filter((c) => c.id !== r.id)].slice(0, 50), this.state = "ready", this.status = "saved", this.open = false);
      } catch (o) {
        this.bike === e && s === this.epoch && (this.status = this.error(o));
      } finally {
        this.busy = false, this.render();
      }
    }
    startReply(e, t = null, a = null) {
      let n = this.reviews.find((l) => l.id === e), s = a ? this.profile.ownedReplies[a] : null, o = t ? this.threads.get(e)?.rows.find((l) => l.id === t) : n;
      if (!n || a && !s || !a && !o) return;
      let r = a || e + ":" + (t || "root");
      if (!this.replyDrafts.has(r)) {
        let l = s || Object.values(this.profile.ownedReplies).find((c) => c.pending && c.parentId === e && (c.replyToId || null) === (t || null));
        this.replyDrafts.set(r, { text: l?.text || "", record: l || null });
      }
      this.replyForm = { key: r, parentId: e, replyToId: s ? s.replyToId : t, editId: a, targetName: s ? n.nickname : o.nickname }, this.open = false, this.nameEditor = false, this.status = "", this.expanded.add(e), !this.threads.has(e) || this.threads.get(e).state !== "ready" ? this.loadReplies(e) : this.render();
    }
    replyDraft() {
      return this.replyForm ? this.replyDrafts.get(this.replyForm.key) : null;
    }
    async submitReply() {
      if (this.busy || !this.replyForm) return;
      let e = this.bike, t = { ...this.replyForm }, a = this.replyDraft(), n = a.text.trim();
      if (!n || [...n].length > 280) {
        this.status = "replyRequired", this.render();
        return;
      }
      let s = this.begin();
      try {
        await this.syncName();
        let o = a.record, r = { ...o, id: o?.id || this.crypto.randomUUID(), token: o?.token || this.token(), bike: e, parentId: t.parentId, replyToId: t.replyToId || null, nickname: this.profile.nickname, text: n, createdAt: o?.createdAt || Date.now(), pending: true };
        a.record = r, this.profile.ownedReplies[r.id] = r;
        try {
          this.persist();
        } catch {
          throw o ? this.profile.ownedReplies[r.id] = o : delete this.profile.ownedReplies[r.id], a.record = o, Error("local_storage");
        }
        let l = await this.write("/api/bike-reviews/replies", { ...r, authorToken: this.profile.authorToken, consent: true });
        if (!ln(l.reply, e, t.parentId) || l.reply.id !== r.id) throw Error("invalid_response");
        Object.assign(r, l.reply, { pending: false }), this.profile.remoteIdentity = true;
        try {
          this.persist();
        } catch {
        }
        let c = this.threads.get(t.parentId) || { rows: [], version: 0, state: "unavailable" }, h = c.rows.some((d) => d.id === r.id);
        if (c.rows = [...c.rows.filter((d) => d.id !== r.id), l.reply].sort((d, u) => d.createdAt - u.createdAt || d.id.localeCompare(u.id)), this.threads.set(t.parentId, c), this.bike === e && s === this.epoch) {
          let d = this.reviews.find((u) => u.id === t.parentId);
          d && !h && !o?.pending && !t.editId && (d.replyCount = (d.replyCount || 0) + 1), this.status = "replySaved", this.replyForm = null, this.replyDrafts.delete(t.key);
        }
      } catch (o) {
        this.bike === e && s === this.epoch && (this.status = this.error(o));
      } finally {
        this.busy = false, this.render();
      }
      this.bike === e && this.status === "replySaved" && await this.loadReplies(t.parentId);
    }
    async removeReply(e) {
      if (this.busy) return;
      let t = this.profile.ownedReplies[e];
      if (!t) return;
      let a = this.bike, n = this.begin();
      try {
        await this.write("/api/bike-reviews/replies", cn(t), "DELETE"), delete this.profile.ownedReplies[e];
        for (let o of Object.values(this.profile.ownedReplies)) o.replyToId === e && (o.replyToId = null);
        try {
          this.persist();
        } catch {
        }
        let s = this.threads.get(t.parentId);
        if (s) {
          s.rows = s.rows.filter((o) => o.id !== e);
          for (let o of s.rows) o.replyToId === e && (o.replyToId = null, o.replyToNickname = null);
        }
        if (this.bike === a && n === this.epoch) {
          let o = this.reviews.find((r) => r.id === t.parentId);
          o && (o.replyCount = Math.max(0, (o.replyCount || 0) - 1)), this.replyForm = null, this.replyDrafts.clear(), this.status = "replyDeleted";
        }
      } catch (s) {
        this.bike === a && n === this.epoch && (this.status = this.error(s));
      } finally {
        this.busy = false, this.render();
      }
    }
    async remove() {
      if (this.busy) return;
      let e = this.bike, t = this.profile.owned[e];
      if (!t) return;
      let a = this.begin();
      try {
        await this.write("/api/bike-reviews", cn(t), "DELETE"), delete this.profile.owned[e];
        for (let n of Object.values(this.profile.ownedReplies)) n.parentId === t.id && delete this.profile.ownedReplies[n.id];
        try {
          this.persist();
        } catch {
        }
        this.drafts.delete(e), this.threads.delete(t.id), this.expanded.delete(t.id), this.bike === e && a === this.epoch && (this.reviews = this.reviews.filter((n) => n.id !== t.id), this.open = false, this.replyForm = null, this.status = "deleted");
      } catch (n) {
        this.bike === e && a === this.epoch && (this.status = this.error(n));
      } finally {
        this.busy = false, this.render();
      }
    }
    dispose() {
      this.controller?.abort(), this.writeController?.abort();
      for (let e of this.threads.values()) e.controller?.abort();
      this.document.removeEventListener("input", this.onInput), this.document.removeEventListener("change", this.onInput), this.document.removeEventListener("submit", this.onSubmit), this.document.removeEventListener("click", this.onClick);
    }
  };
  var sa = class {
    constructor({ indexedDB: e = globalThis.indexedDB, KeyRange: t = globalThis.IDBKeyRange, name: a = "velo-soul-final" } = {}) {
      Object.assign(this, { indexedDB: e, KeyRange: t, name: a });
    }
    open() {
      return new Promise((e, t) => {
        let a = false, n = this.indexedDB.open(this.name, 2);
        n.onupgradeneeded = () => {
          let s = n.result, o = s.objectStoreNames.contains("journeys") ? n.transaction.objectStore("journeys") : s.createObjectStore("journeys", { keyPath: "id" });
          o.indexNames.contains("by-created-id") || o.createIndex("by-created-id", ["createdAt", "id"]);
        }, n.onblocked = () => {
          a = true, t(new Error("Close other open VELO SOUL tabs and retry"));
        }, n.onerror = () => t(n.error), n.onsuccess = () => {
          let s = n.result;
          s.onversionchange = () => s.close(), a ? s.close() : e(s);
        };
      });
    }
    async run(e, t) {
      let a = await this.open();
      return new Promise((n, s) => {
        let o, r;
        try {
          o = a.transaction("journeys", e), o.oncomplete = () => {
            a.close(), n(r);
          }, o.onabort = o.onerror = () => {
            a.close(), s(o.error || new Error("Storage unavailable"));
          };
          let l = t(o.objectStore("journeys"));
          l.onsuccess = () => {
            r = l.result;
          };
        } catch (l) {
          try {
            o?.abort();
          } catch {
          }
          a.close(), s(l);
        }
      });
    }
    async page({ before: e = null, limit: t = 4 } = {}) {
      if (!Number.isInteger(t) || t < 1 || t > 20) throw new Error("Invalid page size");
      let a = await this.open();
      return new Promise((n, s) => {
        let o, r = 0, l = false, c = e, h = [];
        try {
          o = a.transaction("journeys", "readonly"), o.oncomplete = () => {
            a.close(), n({ records: h, total: r, hasMore: l, after: c });
          }, o.onabort = o.onerror = () => {
            a.close(), s(o.error || new Error("Storage unavailable"));
          };
          let d = o.objectStore("journeys"), u = d.count();
          u.onsuccess = () => {
            r = u.result;
          };
          let f = d.index("by-created-id").openCursor(e ? this.KeyRange.upperBound(e, true) : null, "prev");
          f.onsuccess = () => {
            let m = f.result;
            if (m) {
              if (h.length === t) {
                l = true;
                return;
              }
              h.push(m.value), c = m.key, m.continue();
            }
          };
        } catch (d) {
          try {
            o?.abort();
          } catch {
          }
          a.close(), s(d);
        }
      });
    }
  }, oa = class {
    constructor(e) {
      this.store = e, this.generation = 0, this.reset();
    }
    reset() {
      this.generation++, this.records = [], this.before = null, this.hasMore = true, this.busy = false, this.total = 0;
    }
    async next() {
      if (this.busy || !this.hasMore) return null;
      let e = this.generation;
      this.busy = true;
      try {
        let t = await this.store.page({ before: this.before, limit: 4 });
        return e !== this.generation ? null : (this.records.push(...t.records), this.before = t.after, this.hasMore = t.hasMore, this.total = t.total, t);
      } catch (t) {
        if (e === this.generation) throw t;
        return null;
      } finally {
        e === this.generation && (this.busy = false);
      }
    }
  };
  function ai(i, e = Date.now(), t = 1) {
    return `velo-soul-${["lumi", "mori", "bori"].includes(i) ? i : "soul"}-${new Date(e).toISOString().replace(/[:.]/g, "-")}-${t}.jpg`;
  }
  function uo(i, e = globalThis.document) {
    if (!i?.videoWidth || !i.videoHeight) throw new Error("Camera frame unavailable");
    let t = e.createElement("canvas"), a = Math.min(1, 2560 / Math.max(i.videoWidth, i.videoHeight));
    t.width = Math.max(1, Math.round(i.videoWidth * a)), t.height = Math.max(1, Math.round(i.videoHeight * a));
    let n = t.getContext("2d");
    if (!n) throw new Error("Camera canvas unavailable");
    n.drawImage(i, 0, 0, t.width, t.height);
    let s = t.toDataURL("image/jpeg", 0.9);
    if (!s.startsWith("data:image/jpeg;base64,")) throw new Error("Photo encoding failed");
    let o = e.createElement("canvas"), r = Math.min(1, 720 / Math.max(t.width, t.height));
    o.width = Math.max(1, Math.round(t.width * r)), o.height = Math.max(1, Math.round(t.height * r));
    let l = o.getContext("2d");
    if (!l) throw new Error("Photo preview unavailable");
    return l.drawImage(t, 0, 0, o.width, o.height), { full: s, preview: o.toDataURL("image/jpeg", 0.75) };
  }
  function dn(i, e, t = globalThis.document) {
    if (H()) return Wt(i, e, { share: t?.share === true });
    let a = t?.createElement ? t : globalThis.document;
    if (!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(i)) throw new Error("Invalid photo");
    let n = a.createElement("a");
    n.href = i, n.download = e, n.hidden = true, a.body.append(n);
    try {
      n.click();
    } finally {
      n.remove();
    }
  }
  var Mt = Yn;
  function _e(i, e) {
    let t = ["rest", "greeting", "listening", "thinking", "talking"].includes(e) ? e : "rest";
    for (let a of i.querySelectorAll(".soul-puppet")) a.dataset.expression !== t && (a.dataset.expression = t);
  }
  function po(i, e = { active: false }) {
    for (let t of i.querySelectorAll(".character-puppet")) {
      let a = !!e.active && t.dataset.soul === e.soul, n = String(a);
      t.dataset.mouthActive !== n && (t.dataset.mouthActive = n), t.style.setProperty("--speech-open", String(a ? Math.max(0, Math.min(1, Number(e.open) || 0)) : 0));
    }
  }
  var Nr = 900 * 1e3, jr = /* @__PURE__ */ new Set([0, 1, 2, 3, 45, 48, 51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 71, 73, 75, 77, 80, 81, 82, 85, 86, 95, 96, 99]);
  function Lt(i, e = Date.now()) {
    if (!i || ![i.lat, i.lon, i.accuracy, i.time].every(Number.isFinite) || Math.abs(i.lat) > 90 || Math.abs(i.lon) > 180 || i.accuracy < 0 || i.accuracy > 100 || e - i.time > 12e4 || i.time - e > 5e3) return null;
    let t = Math.round(i.lat * 50) / 50, a = Math.round(i.lon * 50) / 50;
    return { latitude: t, longitude: a, accuracy: Math.round(i.accuracy), observedAt: i.time };
  }
  function Ne(i, e = Date.now()) {
    return !!i && Number.isFinite(i.fetchedAt) && Number.isFinite(i.observedAt) && e >= i.fetchedAt - 5e3 && e - i.fetchedAt < Nr && e - i.observedAt < 45 * 6e4;
  }
  function ni(i) {
    return [95, 96, 97, 99].includes(i) ? "storm" : [56, 57, 66, 67].includes(i) ? "freezing_rain" : [71, 73, 75, 77, 85, 86].includes(i) ? "snow" : [51, 53, 55, 61, 63, 65, 80, 81, 82].includes(i) ? "rain" : [45, 48].includes(i) ? "fog" : i === 0 || i === 1 ? "clear" : i === 2 ? "partly_cloudy" : "cloudy";
  }
  function mo(i, e = Date.now()) {
    let t = ni(i.code), a = i.precipitationMm > 0.05 || ["rain", "snow", "freezing_rain"].includes(t) || i.recentPrecipitationMm > 0.1, n = [];
    t === "storm" ? n.push({ kind: "storm", level: 4 }) : t === "freezing_rain" || i.temperatureC <= 2 && a ? n.push({ kind: "ice", level: 3 }) : t === "snow" || i.snowfallCm > 0 ? n.push({ kind: "snow", level: 2 }) : t === "rain" || i.precipitationMm > 0.05 ? n.push({ kind: "rain", level: 2 }) : i.recentPrecipitationMm > 0.1 && n.push({ kind: "wet", level: 1 });
    let s = /* @__PURE__ */ new Set();
    for (let o of [...i.nextHours || []].sort((r, l) => r.at - l.at)) {
      if (!Number.isFinite(o.at) || o.at <= e || o.at > e + 2 * 36e5) continue;
      let r = ni(o.code), l = r === "storm" ? "forecast_storm" : r === "freezing_rain" ? "forecast_ice" : r === "snow" || o.snowfallCm > 0 ? "forecast_snow" : o.probability >= 60 || o.precipitationMm >= 0.2 || r === "rain" ? "forecast_rain" : null;
      !l || s.has(l) || (s.add(l), n.push({ kind: l, level: l === "forecast_storm" ? 3 : l === "forecast_ice" ? 2 : 1, withinHours: Math.max(1, Math.ceil((o.at - e) / 36e5)), at: o.at, probability: o.probability }));
    }
    return n.sort((o, r) => r.level - o.level);
  }
  function ra(i, e = Date.now()) {
    return mo(i, e)[0] || null;
  }
  var un = { en: { clear: "clear skies", partly_cloudy: "partly cloudy skies", cloudy: "cloudy skies", rain: "rain", snow: "snow", freezing_rain: "freezing rain", fog: "fog", storm: "thunderstorms" }, ko: { clear: "맑음", partly_cloudy: "구름 조금", cloudy: "흐림", rain: "비", snow: "눈", freezing_rain: "어는 비", fog: "안개", storm: "뇌우" }, zh: { clear: "晴", partly_cloudy: "局部多云", cloudy: "阴", rain: "雨", snow: "雪", freezing_rain: "冻雨", fog: "雾", storm: "雷雨" } };
  function fo(i, e = "en") {
    let t = un[e] ? e : "en";
    return `${un[t][ni(i.code)]} · ${Math.round(i.temperatureC)}°C`;
  }
  function pn(i, e = "en") {
    let t = si[e]?.[i.kind] || si.en[i.kind];
    return i.withinHours === 1 && (t = t.replace("next two hours", "next hour").replace("앞으로 두 시간 안에", "앞으로 한 시간 안에").replace("未来两小时", "未来约一小时")), t;
  }
  var si = { zh: { storm: "当地天气资料显示有雷雨。先暂停骑行，找安全的室内场所避雨吧。", ice: "冻雨或低温潮湿时，部分路面可能结冰。避免急刹和急转，感觉抓地不稳时在安全处停止骑行。", snow: "当地天气资料显示有雪，路面可能湿滑。放慢速度，避免急刹，必要时安全停下休息。", rain: "当地天气资料显示有雨，湿路面可能打滑。放慢速度，避免急刹和急转。", wet: "天气资料显示近期有降水，部分路面可能仍然潮湿，转弯时慢一些。", forecast_snow: "未来两小时可能下雪，可以提前想好安全的休息地点。", forecast_rain: "未来两小时可能下雨，可以提前想好避雨地点；湿路面可能打滑。" }, en: { storm: "Local weather data indicate thunderstorms. Let’s pause the ride and find a safe indoor shelter.", ice: "With freezing rain, or cold and wet conditions, some surfaces could be icy. Avoid abrupt braking or turns, and stop riding somewhere safe if grip feels uncertain.", snow: "Local weather data indicate snow. Surfaces may be slippery; ease your pace, avoid abrupt braking and consider a safe break.", rain: "Local weather data indicate rain. Wet surfaces may be slippery; ease your pace and avoid abrupt braking or turns.", wet: "The weather data show recent precipitation. Some surfaces may still be wet, so take turns gently.", forecast_snow: "The next two hours include possible snow. We could plan a safe place to pause before it arrives.", forecast_rain: "Rain is possible in the next two hours. We could plan a sheltered break; wet surfaces may become slippery." }, ko: { storm: "주변 날씨 정보에 뇌우가 있어. 라이딩을 쉬고 안전한 실내로 피하자.", ice: "어는 비이거나 춥고 젖은 조건이라 일부 노면이 얼었을 수 있어. 급제동·급회전을 피하고 접지력이 불안하면 안전한 곳에서 라이딩을 멈추자.", snow: "주변 날씨 정보에 눈이 있어. 노면이 미끄러울 수 있으니 속도를 낮추고 급제동을 피하자. 안전하게 쉬어가도 좋아.", rain: "주변 날씨 정보에 비가 있어. 젖은 노면이 미끄러울 수 있으니 속도를 낮추고 급제동·급회전을 피하자.", wet: "최근 강수 정보가 있어. 아직 젖은 곳이 있을 수 있으니 천천히 방향을 바꾸자.", forecast_snow: "앞으로 두 시간 안에 눈이 올 가능성이 있어. 내리기 전에 안전하게 쉴 곳을 생각해둘까?", forecast_rain: "앞으로 두 시간 안에 비가 올 가능성이 있어. 잠깐 피할 곳을 생각해둘까? 젖은 노면은 미끄러울 수 있어." } };
  Object.assign(si.en, { forecast_snow: "Snow is possible in the next two hours. We could plan a safe place to pause before it arrives.", forecast_storm: "Thunderstorms are possible in the next two hours. Let’s plan a safe indoor stop before they arrive.", forecast_ice: "Freezing rain is possible in the next two hours. Surfaces could become icy; let’s plan to stop riding safely before it arrives." });
  Object.assign(si.ko, { forecast_storm: "앞으로 두 시간 안에 뇌우가 올 가능성이 있어. 시작되기 전에 안전한 실내에서 쉴 계획을 세우자.", forecast_ice: "앞으로 두 시간 안에 어는 비가 올 가능성이 있어. 노면이 얼 수 있으니 그 전에 안전하게 라이딩을 멈출 계획을 세우자." });
  Object.assign(si.zh, { forecast_storm: "未来两小时可能出现雷雨，提前计划在安全的室内停下休息吧。", forecast_ice: "未来两小时可能出现冻雨，路面可能结冰，提前计划安全停止骑行吧。" });
  function la(i, e, t = "en", a = ra(i)) {
    let n = t === "ko";
    if (a) return (n ? { lumi: "작은 날씨 소식이 있어. ", mori: "우리 여유 있게 가자. ", bori: "따뜻한 간식보다 먼저, 우리 안전부터 챙기자. " } : { lumi: "A little weather heads-up. ", mori: "Let’s take our time. ", bori: "Before any snack plans, let’s take care of you. " })[e] + pn(a, n ? "ko" : "en");
    let s = Math.round(i.temperatureC), o = un[n ? "ko" : "en"][ni(i.code)];
    return n ? `주변 날씨 정보는 ${o}, 기온은 약 ${s}도야. ` + { lumi: "이런 날엔 어떤 작은 풍경이 눈에 들어올까?", mori: s < 8 ? "쌀쌀하네. 몸이 편한 속도로 함께 가자." : "바람은 편안하게 느껴져? 오늘은 네 속도에 맞출게.", bori: s < 12 ? "나중에 안전하게 쉬면서 따뜻한 간식 이야기할까?" : "오늘 쉬는 시간엔 어떤 간식이 당겨?" }[e] : `Local weather data show ${o}, about ${s} degrees Celsius. ` + { lumi: "What little detail might catch your eye today?", mori: s < 8 ? "A chilly day. Let’s keep a comfortable pace together." : "How does the air feel to you? I’ll follow your pace.", bori: s < 12 ? "When we stop somewhere safe, shall we dream up a warm snack?" : "What snack would you fancy when we take a break?" }[e];
  }
  function mn(i, e, t = "en", a = ra(i)) {
    let n = la(i, e, t, a);
    if (e !== "mori" || !Ne(i) || !jr.has(i.code) || !Number.isFinite(i.temperatureC)) return n;
    let s = ni(i.code), o = ["rain", "snow", "freezing_rain", "storm", "fog"].includes(s) || i.temperatureC <= 2 || i.temperatureC >= 35, r = ["clear", "partly_cloudy"].includes(s) && i.temperatureC >= 8 && i.temperatureC <= 30 && !(i.precipitationMm > 0.05), l = o ? ne.mori.badWeather : r ? ne.mori.goodWeather : null;
    return l ? l[t in l ? t : "en"] + " " + n : n;
  }
  var oi = class {
    constructor() {
      this.seen = /* @__PURE__ */ new Map(), this.lastAt = -1 / 0, this.lastLevel = 0, this.lastKind = null, this.greeted = false;
    }
    candidate(e, t = Date.now()) {
      if (!Ne(e, t)) return null;
      let a = mo(e, t), n = a[0] || null, s = n?.level || 0;
      if (!this.greeted) return { kind: "greeting", level: s, risk: n, greeting: true };
      for (let o of a) {
        let { kind: r, level: l } = o, c = r + (o.withinHours ? ":" + o.withinHours : "");
        if (!(t - (this.seen.get(c) ?? -1 / 0) < 30 * 6e4) && !(t - this.lastAt < 12e4 && l <= this.lastLevel)) return { kind: r, level: l, risk: o };
      }
      return null;
    }
    mark(e, t = Date.now()) {
      e.greeting && (this.greeted = true);
      let a = e.risk, n = a ? a.kind + (a.withinHours ? ":" + a.withinHours : "") : e.kind;
      this.seen.set(n, t), this.lastAt = t, this.lastLevel = e.level, this.lastKind = e.kind;
    }
  };
  var ca = class {
    constructor({ fetchImpl: e = Q, getSoul: t = () => "mori", getLanguage: a = () => "en", canSpeak: n = () => false, speak: s = () => false, onChange: o = () => {
    }, refreshPosition: r = async () => null, now: l = Date.now, setTimer: c = (...d) => globalThis.setTimeout(...d), clearTimer: h = (...d) => globalThis.clearTimeout(...d) } = {}) {
      Object.assign(this, { fetchImpl: e, getSoul: t, getLanguage: a, canSpeak: n, speak: s, onChange: o, refreshPosition: r, now: l, setTimer: c, clearTimer: h }), this.epoch = 0, this.active = false, this.autoSpeak = true, this.gate = new oi(), this.state = "off";
    }
    setState(e) {
      this.state = e, this.onChange(e, this.snapshot);
    }
    start() {
      this.active || (this.active = true, this.epoch++, this.startedAt = this.now(), this.nextFetch = 0, this.lastAttempt = -1 / 0, this.setState("waiting"), this.schedule());
    }
    stop() {
      this.active = false, this.epoch++, this.controller?.abort(), this.controller = null, this.clearTimer(this.timer), this.timer = null, this.snapshot = null, this.point = null, this.areaKey = null, this.busy = false, this.gate = new oi(), this.setState("off");
    }
    position(e) {
      if (!this.active) return;
      let t = Lt(e, this.now());
      if (!t) return;
      let a = `${t.latitude},${t.longitude}`;
      this.point = e, a !== this.areaKey && (this.areaKey = a, this.snapshot = null, this.nextFetch = 0, this.setState("loading")), this.refresh();
    }
    reference() {
      return this.active && Lt(this.point, this.now()) && Ne(this.snapshot, this.now()) ? this.snapshot.id : null;
    }
    openingPending() {
      return this.active && this.autoSpeak && !this.gate.greeted && this.state !== "unavailable" && (!!this.reference() || this.now() - this.startedAt < 15e3);
    }
    schedule() {
      this.clearTimer(this.timer), this.active && (this.timer = this.setTimer(() => {
        this.tick(), this.schedule();
      }, 5e3));
    }
    tick() {
      this.active && (this.snapshot && !Ne(this.snapshot, this.now()) && (this.snapshot = null, this.setState("stale")), this.refresh(), this.flush());
    }
    preview() {
      if (!this.reference() || !this.autoSpeak) return null;
      let e = this.gate.candidate(this.snapshot, this.now());
      return e ? { notice: e, line: (e.greeting ? mn : la)(this.snapshot, this.getSoul(), this.getLanguage(), e.risk) } : null;
    }
    flush() {
      if (!this.reference() || !this.autoSpeak || !this.canSpeak()) return;
      let e = this.gate.candidate(this.snapshot, this.now());
      if (!e) return;
      let t = (e.greeting ? mn : la)(this.snapshot, this.getSoul(), this.getLanguage(), e.risk);
      this.speak(t, this.getLanguage(), e) && this.gate.mark(e, this.now());
    }
    async refresh() {
      if (!this.active || this.busy || this.now() < this.nextFetch && Lt(this.point, this.now()) || this.now() - this.lastAttempt < 6e4 || !this.point) return;
      let e = this.epoch;
      this.busy = true, this.lastAttempt = this.now();
      let t = new AbortController();
      this.controller = t;
      let a = () => this.active && e === this.epoch, n;
      try {
        let s = Lt(this.point, this.now());
        if (!s) {
          let c = await this.refreshPosition();
          if (!a()) return;
          if (s = Lt(c, this.now()), !s) throw Error("weather_gps");
          this.point = c;
          let h = `${s.latitude},${s.longitude}`;
          h !== this.areaKey && (this.snapshot = null, this.areaKey = h);
        }
        if (this.snapshot && Ne(this.snapshot, this.now()) && this.now() < this.nextFetch) {
          this.setState("ready");
          return;
        }
        let o = this.areaKey;
        this.setState("loading"), n = this.setTimer(() => t.abort(), 12e3);
        let r = await this.fetchImpl("/api/weather", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(s), signal: t.signal }), l = await r.json();
        if (!a() || o !== this.areaKey) return;
        if (!r.ok || typeof l.id != "string" || l.source !== "Open-Meteo" || !Ne(l, this.now()) || !Number.isFinite(l.temperatureC) || !Number.isFinite(l.code)) throw Error(l.error || "weather_unavailable");
        this.snapshot = l, this.nextFetch = this.now() + 3e5, this.setState("ready"), this.flush();
      } catch (s) {
        a() && (this.snapshot = null, this.nextFetch = this.now() + 6e4, this.setState(s.message === "weather_gps" ? "waiting" : "unavailable"));
      } finally {
        this.clearTimer(n), a() && (this.busy = false), this.controller === t && (this.controller = null);
      }
    }
  };
  var ha = { ko: { title: "주변 날씨", off: "GPS를 켜면 날씨를 자동으로 확인해요", waiting: "위치 신호를 기다리고 있어요", loading: "주변 날씨를 확인하고 있어요", unavailable: "날씨를 불러오지 못했어요 · 자동 재시도", stale: "최신 날씨를 다시 확인하고 있어요", auto: "날씨로 첫인사·주의 알림 듣기", privacy: "GPS를 켜면 약 2km 격자의 위치를 서버와 Open-Meteo에 보내요. 정확한 좌표는 보내지 않아요.", note: "예보 모델 추정치 · 실제 노면 상태를 확인한 것은 아니에요.", time: "자료 시각" }, en: { title: "Local weather", off: "Enable GPS for automatic local weather", waiting: "Waiting for a location fix", loading: "Checking local weather", unavailable: "Weather unavailable · Retrying automatically", stale: "Refreshing old weather data", auto: "Weather greeting and automatic precautions", privacy: "With GPS enabled, an approximate 2 km location grid is shared with our server and Open-Meteo. Exact coordinates stay on your device.", note: "Weather model estimate · Road conditions are not measured.", time: "Data time" }, zh: { title: "当地天气", off: "开启 GPS 后自动获取当地天气", waiting: "正在等待定位信号", loading: "正在获取当地天气", unavailable: "天气暂不可用 · 将自动重试", stale: "正在更新过期天气", auto: "开场天气寒暄和自动注意提醒", privacy: "开启 GPS 后，将约 2 公里网格的位置发送给本站和 Open-Meteo，不发送精确坐标。", note: "天气模型估计值，不代表实际路面检测。", time: "数据时间" } };
  function At(i = "en") {
    let e = ha[i] || ha.en;
    return `<details class="weather-card" data-weather-card data-no-translate><summary><span aria-hidden="true">☁</span> <b>${e.title}</b><span data-weather-summary>${e.off}</span></summary><p data-weather-alert hidden></p><p data-weather-time class="small"></p><label class="weather-auto"><input type="checkbox" data-weather-auto checked> ${e.auto}</label><p class="small">${e.privacy}</p><p class="small">${e.note}</p><a href="https://open-meteo.com/" target="_blank" rel="noopener">${i === "ko" ? "날씨 자료:" : i === "zh" ? "天气数据：" : "Weather data by"} Open-Meteo</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a><span class="small"> · VELO SOUL ${i === "ko" ? "요약·주의 안내" : i === "zh" ? "摘要与提醒" : "summary & precautions"}</span></details>`;
  }
  function go(i, e, t, a = "en", n = true) {
    let s = ha[a] || ha.en, o = Ne(e), r = o ? ra(e) : null;
    i.querySelectorAll("[data-weather-summary]").forEach((l) => l.textContent = o ? `${r ? "⚠ " : ""}${fo(e, a)}` : s[t] || s.off), i.querySelectorAll("[data-weather-time]").forEach((l) => l.textContent = o ? `${s.time}: ${new Date(e.observedAt).toLocaleTimeString(a === "ko" ? "ko-KR" : a === "zh" ? "zh-CN" : "en-GB", { hour: "2-digit", minute: "2-digit" })}` : ""), i.querySelectorAll("[data-weather-alert]").forEach((l) => {
      l.hidden = !r, l.textContent = r ? pn(r, a) : "";
    }), i.querySelectorAll("[data-weather-auto]").forEach((l) => l.checked = n);
  }
  var Et = class {
    constructor({ Context: e = globalThis.AudioContext || globalThis.webkitAudioContext, navigator: t = globalThis.navigator, document: a = globalThis.document, setTimer: n = (...o) => globalThis.setTimeout(...o), clearTimer: s = (...o) => globalThis.clearTimeout(...o) } = {}) {
      Object.assign(this, { Context: e, navigator: t, document: a, setTimer: n, clearTimer: s }), this.inputs = /* @__PURE__ */ new Map(), this.playbacks = /* @__PURE__ */ new Set(), this.mediaPlayers = /* @__PURE__ */ new Set(), this.waits = /* @__PURE__ */ new Map(), this.epoch = 0, this.changed = () => {
        if (!this.document?.hidden) {
          for (let o of this.mediaPlayers) o.recover?.();
          (this.inputs.size || this.playbacks.size) && this.context && this.context.state !== "running" && this.recover();
        }
      };
    }
    getContext() {
      if (!this.context || this.context.state === "closed") {
        if (!this.Context) throw Error("unsupported");
        this.context = new this.Context({ latencyHint: "interactive" }), this.context.onstatechange = this.changed, this.navigator?.mediaDevices?.addEventListener?.("devicechange", this.changed), this.navigator?.audioSession?.addEventListener?.("statechange", this.changed), this.document?.addEventListener?.("visibilitychange", this.changed);
      }
      return this.context;
    }
    acquire(e, t = {}) {
      this.inputs.set(e, t);
      try {
        return this.getContext();
      } catch (a) {
        throw this.release(e), a;
      }
    }
    captureReady(e) {
      this.inputs.has(e) && this.devices?.refresh();
    }
    getOutput() {
      return this.devices?.destination() || this.getContext().destination;
    }
    setPlayback(e, t) {
      t ? this.playbacks.add(e) : this.playbacks.delete(e);
    }
    release(e) {
      !this.inputs.delete(e) || this.inputs.size || (this.devices?.notify(), this.epoch++, this.cancelWaits(), this.pending = null);
    }
    wait(e) {
      return new Promise((t) => {
        let a = this.setTimer(() => {
          this.waits.delete(a), t();
        }, e);
        this.waits.set(a, t);
      });
    }
    cancelWaits() {
      for (let [e, t] of this.waits) this.clearTimer(e), t();
      this.waits.clear();
    }
    async resumeAttempt(e) {
      let t;
      try {
        await Promise.race([Promise.resolve().then(() => e.resume()).catch(() => {
        }), new Promise((a) => {
          t = this.setTimer(a, 700), this.waits.set(t, a);
        })]);
      } finally {
        this.clearTimer(t), this.waits.delete(t);
      }
    }
    recover() {
      if (this.context?.state === "running") return Promise.resolve(true);
      if (this.pending) return this.pending;
      if (!this.inputs.size && !this.playbacks.size || !this.context || this.document?.hidden) return Promise.resolve(false);
      let e = this.epoch, t = this.context, a = () => e === this.epoch && (this.inputs.size || this.playbacks.size) && !this.document?.hidden && t === this.context, n = Promise.resolve().then(async () => {
        for (let s of this.inputs.values()) s.onInterrupt?.();
        for (let s of [0, 250, 700, 1400, 2500]) {
          if (s && await this.wait(s), !a()) return false;
          if (t.state === "running") return true;
          if (t.state === "closed") break;
          if (this.navigator?.audioSession?.state !== "interrupted") {
            if (await this.resumeAttempt(t), !a()) return false;
            if (t.state === "running") return true;
          }
        }
        if (a()) for (let s of [...this.inputs.values()]) s.onFailure?.();
        return false;
      }).finally(() => {
        this.pending === n && (this.pending = null, this.cancelWaits());
      });
      return this.pending = n, n;
    }
    dispose() {
      this.devices?.dispose(), this.playbacks.clear(), this.mediaPlayers.clear();
      for (let t of [...this.inputs.keys()]) this.release(t);
      this.navigator?.mediaDevices?.removeEventListener?.("devicechange", this.changed), this.navigator?.audioSession?.removeEventListener?.("statechange", this.changed), this.document?.removeEventListener?.("visibilitychange", this.changed);
      let e = this.context;
      this.context = null, e && (e.onstatechange = null, e.close().catch(() => {
      }));
    }
  };
  function Dr() {
    let i = 0, e = 0, t;
    return (a, n) => {
      t !== n && (i = e = 0, t = n);
      let s = new Uint8Array((Math.ceil(a.length * 16e3 / n) + 2) * 2), o = new DataView(s.buffer), r = 0;
      for (let l of a) {
        let c = 16e3 / n;
        for (; c > 1e-9; ) {
          let h = Math.min(1 - i, c);
          if (e += l * h, i += h, c -= h, i >= 1 - 1e-9) {
            let d = Math.max(-1, Math.min(1, e));
            o.setInt16(r, Math.round(d * (d < 0 ? 32768 : 32767)), true), r += 2, i = e = 0;
          }
        }
      }
      return s.slice(0, r);
    };
  }
  var da = class {
    constructor({ Socket: e, url: t, onPartial: a, onFinal: n, onUnavailable: s, setTimer: o = (...l) => globalThis.setTimeout(...l), clearTimer: r = (...l) => globalThis.clearTimeout(...l) }) {
      Object.assign(this, { onPartial: a, onFinal: n, onUnavailable: s, setTimer: o, clearTimer: r }), this.queue = [], this.queuedBytes = 0, this.encode = Dr();
      try {
        this.socket = new e(t);
      } catch {
        this.setTimer(() => this.fail(), 0);
        return;
      }
      this.timer = o(() => this.fail(), 6e3), this.socket.onopen = () => {
        if (!this.closed) {
          for (let l of this.queue) this.send(l);
          this.queue = [], this.queuedBytes = 0, this.finishing && this.send(JSON.stringify({ type: "finish" }));
        }
      }, this.socket.onmessage = (l) => {
        if (this.closed) return;
        let c;
        try {
          c = JSON.parse(l.data);
        } catch {
          return this.fail();
        }
        if (!c || typeof c != "object" || Array.isArray(c)) return this.fail();
        c.type === "ready" ? (this.clearTimer(this.timer), this.finishing && (this.timer = this.setTimer(() => this.fail(), 1e4))) : c.type === "partial" && typeof c.text == "string" ? this.onPartial(c.text.slice(0, 1e3)) : c.type === "final" && typeof c.text == "string" ? (this.close(), this.onFinal(c.text.slice(0, 1e3))) : c.type === "error" ? this.fail(typeof c.error == "string" ? c.error : "network") : this.fail();
      }, this.socket.onerror = () => this.fail(), this.socket.onclose = () => {
        this.closed || this.fail();
      };
    }
    send(e) {
      if (!this.closed) {
        if (this.socket.bufferedAmount > 131072) return this.fail();
        try {
          this.socket.send(e);
        } catch {
          this.fail();
        }
      }
    }
    write(e, t) {
      if (this.closed || this.finishing) return;
      let a = this.encode(e, t);
      a.length && (this.socket?.readyState === 1 ? this.send(a) : (this.queue.push(a), this.queuedBytes += a.length, this.queuedBytes > 192e3 && this.fail()));
    }
    finish() {
      this.closed || this.finishing || (this.finishing = true, this.clearTimer(this.timer), this.timer = this.setTimer(() => this.fail(), 1e4), this.socket?.readyState === 1 && this.send(JSON.stringify({ type: "finish" })));
    }
    fail(e = "network") {
      this.closed || (this.close(), this.onUnavailable(e));
    }
    close() {
      this.closed = true, this.clearTimer(this.timer), this.queue = [], this.queuedBytes = 0;
      let e = this.socket;
      if (e) {
        e.onopen = e.onmessage = e.onerror = e.onclose = null;
        try {
          e.close();
        } catch {
        }
      }
    }
  };
  function Fr(i, e) {
    let t = i.reduce((h, d) => h + d.length, 0), a = new Float32Array(t), n = 0;
    for (let h of i) a.set(h, n), n += h.length;
    let s = 16e3, o = Math.floor(t * s / e), r = new Uint8Array(44 + o * 2), l = new DataView(r.buffer), c = (h, d) => [...d].forEach((u, f) => r[h + f] = u.charCodeAt(0));
    c(0, "RIFF"), l.setUint32(4, r.length - 8, true), c(8, "WAVE"), c(12, "fmt "), l.setUint32(16, 16, true), l.setUint16(20, 1, true), l.setUint16(22, 1, true), l.setUint32(24, s, true), l.setUint32(28, s * 2, true), l.setUint16(32, 2, true), l.setUint16(34, 16, true), c(36, "data"), l.setUint32(40, o * 2, true);
    for (let h = 0; h < o; h++) {
      let d = Math.floor(h * e / s), u = Math.max(d + 1, Math.floor((h + 1) * e / s)), f = 0;
      for (let g = d; g < Math.min(u, t); g++) f += a[g];
      let m = Math.max(-1, Math.min(1, f / (u - d)));
      l.setInt16(44 + h * 2, Math.round(m * (m < 0 ? 32768 : 32767)), true);
    }
    return r;
  }
  var at = class {
    constructor({ mediaDevices: e = globalThis.navigator?.mediaDevices, Context: t = globalThis.AudioContext || globalThis.webkitAudioContext, WorkletNode: a = globalThis.AudioWorkletNode, audioSession: n, document: s = globalThis.document, onLevel: o = () => {
    }, setTimer: r = (...c) => globalThis.setTimeout(...c), clearTimer: l = (...c) => globalThis.clearTimeout(...c) } = {}) {
      Object.assign(this, { mediaDevices: e, Context: t, WorkletNode: a, document: s, onLevel: o, setTimer: r, clearTimer: l }), this.serial = 0, this.waits = /* @__PURE__ */ new Map(), this.ownsSession = !n, this.audioSession = n || new Et({ Context: t, setTimer: r, clearTimer: l }), this.deviceChanged = () => {
        if (this.document?.hidden) return;
        let c = this.stream?.getTracks() || [];
        c.some((h) => h.readyState === "ended") ? this.recoverCapture() : c.some((h) => h.muted) && this.deferMutedRecovery();
      };
    }
    constraints() {
      let e = this.audioSession.inputDeviceId;
      return { audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, ...e ? { deviceId: { exact: e } } : {} }, video: false };
    }
    async open() {
      if (this.opening) return this.opening;
      if (!this.mediaDevices?.getUserMedia || !this.Context) throw Error("unsupported");
      let e = this.serial;
      return this.opening = (async () => {
        let t = this.audioSession.acquire(this, { onInterrupt: () => this.receiver?.resetCapture?.(), onFailure: () => {
          this.routeFailed = true, this.receiver?.fail("audio-capture");
        }, changeInput: () => this.recoverCapture(true), getInput: () => this.stream?.getTracks()[0] });
        this.context = t;
        let a = Promise.resolve(t.resume());
        a.catch(() => {
        });
        let n = Ft(this.constraints(), this.mediaDevices, { isCurrent: () => e === this.serial }).then((o) => {
          if (e !== this.serial) {
            o.getTracks().forEach((r) => r.stop());
            return;
          }
          return this.stream = o, this.audioSession.captureReady(this), o;
        }), [s] = await this.deadline(Promise.all([n, a]), H() ? 95e3 : 45e3);
        if (e === this.serial && (t.state !== "running" && await this.audioSession.recover(), e === this.serial)) {
          if (t.state !== "running") throw Error("audio-capture");
          await this.deadline(this.connectStream(s, e), 3e3), e === this.serial && (this.mediaDevices.addEventListener?.("devicechange", this.deviceChanged), this.document?.addEventListener?.("visibilitychange", this.deviceChanged));
        }
      })().catch((t) => {
        if (e === this.serial) throw this.release(), t;
      }), this.opening;
    }
    async deadline(e, t) {
      let a;
      try {
        return await Promise.race([e, new Promise((n, s) => {
          a = this.setTimer(() => {
            this.waits.delete(a), s(Error("audio-capture"));
          }, t), this.waits.set(a, () => s(Error("cancelled")));
        })]);
      } finally {
        this.clearTimer(a), this.waits.delete(a);
      }
    }
    async connectStream(e, t) {
      let a = this.context;
      if (a.audioWorklet && this.WorkletNode && !this.workletLoaded) {
        if (await a.audioWorklet.addModule("/mic-worklet.js?v=" + se), t !== this.serial) return;
        this.workletLoaded = true;
      }
      if (t !== this.serial) return;
      let n = a.createMediaStreamSource(e);
      this.source = n;
      let s;
      a.audioWorklet && this.WorkletNode ? (s = new this.WorkletNode(a, "soul-mic"), s.port.onmessage = (r) => this.samples(r.data, a.sampleRate)) : (s = a.createScriptProcessor(2048, 1, 1), s.onaudioprocess = (r) => this.samples(new Float32Array(r.inputBuffer.getChannelData(0)), a.sampleRate)), this.node = s;
      let o = a.createGain();
      this.mute = o, o.gain.value = 0, n.connect(s), s.connect(o), o.connect(a.destination);
      for (let r of e.getTracks()) {
        let l = () => t === this.serial && e === this.stream;
        r.addEventListener("ended", () => {
          l() && this.recoverCapture();
        }), r.addEventListener("mute", () => {
          l() && (this.receiver?.resetCapture?.(), this.deferMutedRecovery());
        }), r.addEventListener("unmute", () => {
          l() && (this.clearTimer(this.muteTimer), this.muteTimer = null, a.state !== "running" && this.audioSession.recover());
        });
      }
    }
    deferMutedRecovery() {
      if (this.muteTimer || this.document?.hidden) return;
      let e = this.serial;
      this.muteTimer = this.setTimer(() => {
        this.muteTimer = null, e === this.serial && !this.document?.hidden && this.stream?.getTracks().some((t) => t.muted) && this.recoverCapture();
      }, 4500);
    }
    wait(e) {
      return new Promise((t) => {
        let a = this.setTimer(() => {
          this.waits.delete(a), t();
        }, e);
        this.waits.set(a, t);
      });
    }
    recoverCapture(e = false) {
      if (this.repair || !this.stream || this.document?.hidden) return this.repair;
      let t = this.serial, a = () => t === this.serial;
      this.receiver?.resetCapture?.();
      let n = Promise.resolve().then(async () => {
        if (await this.wait(400), !a() || !e && this.stream?.getTracks().every((r) => r.readyState !== "ended" && !r.muted)) return;
        this.dropGraph(), this.stream?.getTracks().forEach((r) => r.stop()), this.stream = null;
        let s = false, o = Ft(this.constraints(), this.mediaDevices, { isCurrent: () => !s && a() }).then((r) => {
          if (s || !a()) throw r.getTracks().forEach((l) => l.stop()), Error("cancelled");
          return r;
        });
        try {
          let r = await Promise.race([o, this.wait(4e3).then(() => {
            throw Error("audio-capture");
          })]);
          if (!a()) {
            r.getTracks().forEach((l) => l.stop());
            return;
          }
          return this.stream = r, this.audioSession.captureReady(this), await this.deadline(this.connectStream(r, t), 3e3), a() ? await this.audioSession.recover() : false;
        } finally {
          s = true;
        }
      }).catch(() => (a() && (this.routeFailed = true, this.dropGraph(), this.stream?.getTracks().forEach((s) => s.stop()), this.stream = null, this.receiver?.fail("audio-capture")), false)).finally(() => {
        if (this.repair === n) {
          this.repair = null;
          for (let [s, o] of this.waits) this.clearTimer(s), o();
          this.waits.clear();
        }
      });
      return this.repair = n, n;
    }
    samples(e, t) {
      !this.repair && this.context?.state === "running" && !this.stream?.getTracks().some((a) => a.muted) && this.receiver?.samples(e, t);
    }
    async attach(e) {
      let t = this.serial;
      if (await this.open(), this.repair && await this.repair, t === this.serial) {
        if (this.routeFailed) throw Error("audio-capture");
        e.active && this.stream && (this.receiver = e);
      }
    }
    detach(e) {
      this.receiver === e && (this.receiver = null, this.onLevel(0));
    }
    dropGraph() {
      this.node?.port && (this.node.port.onmessage = null), this.node && (this.node.onaudioprocess = null), this.node?.disconnect(), this.source?.disconnect(), this.mute?.disconnect(), this.node = this.source = this.mute = null;
    }
    release() {
      this.serial++, this.receiver = null, this.onLevel(0), this.clearTimer(this.muteTimer), this.muteTimer = null;
      for (let [e, t] of this.waits) this.clearTimer(e), t();
      this.waits.clear(), this.repair = null, this.mediaDevices?.removeEventListener?.("devicechange", this.deviceChanged), this.document?.removeEventListener?.("visibilitychange", this.deviceChanged), this.stream?.getTracks().forEach((e) => e.stop()), this.stream = null, this.dropGraph(), this.audioSession.release(this), this.ownsSession && this.audioSession.dispose(), this.context = this.opening = null, this.routeFailed = false, this.workletLoaded = false;
    }
  };
  function ua({ input: i = new at(), Socket: e, location: t = globalThis.location, fetchImpl: a = Q, toBase64: n = (l) => globalThis.btoa(l), now: s = Date.now, setTimer: o = (...l) => globalThis.setTimeout(...l), clearTimer: r = (...l) => globalThis.clearTimeout(...l) } = {}) {
    let l = 0;
    return class {
      constructor() {
        this.active = false, this.chunks = [], this.preroll = [], this.noise = 2e-3, this.total = this.quiet = this.candidate = this.voiced = 0, this.startTimeoutMs = H() ? 1e5 : 5e4;
      }
      start() {
        this.active = true, i.attach(this).catch((h) => {
          this.active && this.fail(h.name === "NotAllowedError" ? "not-allowed" : h.message === "unsupported" ? "unsupported" : "audio-capture");
        });
      }
      resetCapture() {
        !this.active || this.finalizing || (this.stream?.close(), this.stream = null, this.chunks = [], this.preroll = [], this.total = this.quiet = this.candidate = this.voiced = 0, this.speech = false, this.started = false, this.quietReported = false, this.noise = 2e-3, this.onaudiorecovering?.());
      }
      watchCapture() {
        r(this.captureTimer), this.captureTimer = o(() => {
          if (!(!this.active || this.finalizing)) {
            if (s() - this.lastSampleAt >= 6e3) return this.fail("audio-capture");
            this.watchCapture();
          }
        }, 6e3);
      }
      openStream() {
        if (e && t && Date.now() >= l) {
          let h = ls(t);
          h.searchParams.set("language", this.language()), this.stream = new da({ Socket: e, url: h.href, setTimer: o, clearTimer: r, onPartial: (d) => {
            this.active && this.onresult?.({ results: [{ 0: { transcript: d }, isFinal: false }] });
          }, onFinal: (d) => {
            this.active && this.deliver(d);
          }, onUnavailable: (d) => {
            if (this.stream = null, l = Date.now() + 6e4, !!this.active) {
              if (["rate_limited", "provider_quota"].includes(d)) return this.fail(d);
              this.finalizing && this.transcribe();
            }
          } });
        }
      }
      samples(h, d) {
        if (!this.active || this.finalizing || (this.lastSampleAt = s(), this.captureTimer || this.watchCapture(), !this.started && (this.started = true, this.onstart?.(), !this.active))) return;
        this.rate = d;
        let u = h.length / d * 1e3, f = Math.sqrt(h.reduce((g, b) => g + b * b, 0) / h.length);
        i.onLevel(Math.min(1, f * 12));
        let m = f > Math.max(8e-3, this.noise * 2.8);
        if (!this.speech) {
          for (this.preroll.push(h); this.preroll.length > Math.ceil(d * 0.35 / h.length); ) this.preroll.shift();
          if (this.candidate = m ? this.candidate + u : 0, m || (this.noise = Math.max(1e-3, Math.min(0.025, this.noise * 0.95 + f * 0.05))), this.quiet += u, this.candidate >= 120) {
            if (this.speech = true, this.chunks = this.preroll, this.preroll = [], this.quiet = 0, this.voiced = this.candidate, this.total = this.chunks.reduce((g, b) => g + b.length, 0) / d * 1e3, this.onspeechstart?.(), this.active && this.openStream(), this.active) for (let g of this.chunks) this.stream?.write(g, d);
          } else this.quiet > 8e3 && !this.quietReported && (this.quietReported = true, this.onquiet?.());
          return;
        }
        this.chunks.push(h), this.total += u, this.stream?.write(h, d), this.quiet = m ? 0 : this.quiet + u, m && (this.voiced += u), (this.quiet >= 450 || this.total >= 15e3) && this.stop();
      }
      async stop() {
        if (!(!this.active || this.finalizing)) {
          if (!this.speech || this.voiced < 160) {
            this.abort(), this.onerror?.({ error: "no-speech" });
            return;
          }
          if (this.finalizing = true, i.detach(this), this.onspeechend?.(), this.ontranscribing?.(), r(this.captureTimer), this.captureTimer = null, this.stream && !this.stream.closed) {
            this.stream.finish();
            return;
          }
          return this.transcribe();
        }
      }
      language() {
        return this.inputLanguage || { "ko-KR": "ko", "en-US": "en", "zh-CN": "zh" }[this.lang] || "auto";
      }
      deliver(h) {
        if (!h.trim()) {
          this.fail("no-speech");
          return;
        }
        this.onresult?.({ results: [{ 0: { transcript: h }, isFinal: true }] }), this.active && (this.abort(), this.onend?.());
      }
      async transcribe() {
        if (!this.active || this.uploading) return;
        this.uploading = true;
        let h = Fr(this.chunks, this.rate);
        this.chunks = [], this.preroll = [];
        let d = "";
        for (let u = 0; u < h.length; u += 8192) d += String.fromCharCode(...h.subarray(u, u + 8192));
        this.controller = new AbortController(), this.timer = o(() => this.controller?.abort(), 25e3);
        try {
          let u = await a("/api/transcribe", { method: "POST", headers: { "Content-Type": "application/json" }, signal: this.controller.signal, body: JSON.stringify({ audio: "data:audio/wav;base64," + n(d), language: this.language() }) }), f = await u.json();
          if (!this.active) return;
          if (!u.ok) throw new Error(f.error || "network");
          if (typeof f.text != "string") throw new Error("invalid_response");
          this.deliver(f.text);
        } catch (u) {
          this.active && this.fail(u.name === "AbortError" ? "asr_timeout" : u.message);
        } finally {
          r(this.timer);
        }
      }
      fail(h) {
        this.abort(), this.onerror?.({ error: h });
      }
      abort() {
        this.active = false, this.stream?.close(), this.stream = null, i.detach(this), this.controller?.abort(), r(this.timer), r(this.captureTimer), this.captureTimer = null, this.chunks = [], this.preroll = [];
      }
    };
  }
  var pa = class {
    constructor({ document: e = globalThis.document, URL: t = globalThis.URL, fetchImpl: a = Q, setTimer: n = (...l) => globalThis.setTimeout(...l), clearTimer: s = (...l) => globalThis.clearTimeout(...l), mouth: o, decode: r } = {}) {
      Object.assign(this, { URL: t, fetchImpl: a, setTimer: n, clearTimer: s, mouth: o, decode: r }), this.serial = 0, this.cache = /* @__PURE__ */ new Map(), this.preloads = /* @__PURE__ */ new Map(), this.bytes = 0, this.audio = e?.createElement?.("audio"), this.audio && (this.audio.preload = "auto", this.audio.setAttribute("playsinline", ""));
    }
    prepare() {
      if (!this.audio) return Promise.resolve(false);
      if (this.prepared || this.playing) return Promise.resolve(true);
      let e = new Uint8Array(46), t = new DataView(e.buffer), a = (n, s) => [...s].forEach((o, r) => e[n + r] = o.charCodeAt(0));
      a(0, "RIFF"), t.setUint32(4, 38, true), a(8, "WAVEfmt "), t.setUint32(16, 16, true), t.setUint16(20, 1, true), t.setUint16(22, 1, true), t.setUint32(24, 16e3, true), t.setUint32(28, 32e3, true), t.setUint16(32, 2, true), t.setUint16(34, 16, true), a(36, "data"), t.setUint32(40, 2, true), this.clearSource(), this.objectURL = this.URL.createObjectURL(new Blob([e], { type: "audio/wav" })), this.audio.src = this.objectURL;
      try {
        return Promise.resolve(this.audio.play()).then(() => (this.prepared = true, true), () => false);
      } catch {
        return Promise.resolve(false);
      }
    }
    clearSource() {
      this.objectURL && (this.audio?.removeAttribute("src"), this.URL.revokeObjectURL(this.objectURL), this.objectURL = null);
    }
    recover() {
      if (!this.playing || !this.audio?.paused || this.recovering) return;
      let e = this.serial;
      this.recovering = true;
      try {
        Promise.resolve(this.audio.play()).catch((t) => {
          e === this.serial && this.finish?.(t);
        }).finally(() => {
          this.recovering = false;
        });
      } catch (t) {
        this.recovering = false, this.finish?.(t);
      }
    }
    stop() {
      this.serial++, this.controller?.abort(), this.controller = null, this.clearTimer(this.fetchTimer), this.fetchTimer = null, this.finish?.(), this.finish = null, this.mouth?.stop(), this.playing && (this.audio.pause(), this.playing = false), this.clearSource();
    }
    remember(e, t) {
      if (t.byteLength > 4e6) return;
      let a = this.cache.get(e);
      for (a && (this.bytes -= a.byteLength), this.cache.delete(e), this.cache.set(e, t), this.bytes += t.byteLength; this.cache.size > 8 || this.bytes > 8e6; ) {
        let n = this.cache.keys().next().value;
        this.bytes -= this.cache.get(n).byteLength, this.cache.delete(n);
      }
    }
    preload(e, { language: t = "en", soul: a = "lumi", source: n } = {}) {
      let s = JSON.stringify([n || "", e, t, a]);
      if (this.cache.has(s)) return Promise.resolve(this.cache.get(s));
      if (this.preloads.has(s)) return this.preloads.get(s).promise;
      let o = new AbortController(), r = { controller: o, dynamic: !n }, l = this.setTimer(() => o.abort(), n ? 3e3 : 8e3);
      for (r.promise = (async () => {
        try {
          let c = await this.fetchImpl(n || "/api/speech", { signal: o.signal, ...n ? {} : { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: e, language: t, soul: a }) } });
          if (!c.ok || Number(c.headers.get("content-length")) > 4e6) throw Error("audio");
          let h = await c.arrayBuffer();
          if (h.byteLength < 44 || h.byteLength > 4e6 || o.signal.aborted) throw Error("audio");
          return this.remember(s, h), h;
        } catch {
          return null;
        } finally {
          this.clearTimer(l), this.preloads.get(s) === r && this.preloads.delete(s);
        }
      })(), this.preloads.set(s, r); this.preloads.size > 8; ) {
        let c = this.preloads.keys().next().value;
        this.preloads.get(c).controller.abort(), this.preloads.delete(c);
      }
      return r.promise;
    }
    cancelPrefetches() {
      for (let [e, t] of this.preloads) t.dynamic && (t.controller.abort(), this.preloads.delete(e));
    }
    async speak(e, { language: t, soul: a, source: n, report: s, allowed: o = () => true }) {
      this.stop();
      let r = this.serial, l = () => r === this.serial;
      if (!this.audio) {
        s("unavailable");
        return;
      }
      let c = this.controller = new AbortController();
      try {
        for (let h of e) {
          if (!l()) return;
          if (!o()) {
            s("blocked");
            return;
          }
          let d = JSON.stringify([n || "", h, t, a]), u = this.cache.get(d);
          if (!u && this.preloads.has(d) && (u = await this.preloads.get(d).promise), !l()) return;
          if (!u) {
            this.fetchTimer = this.setTimer(() => c.abort(), 35e3);
            let f = await this.fetchImpl(n || "/api/speech", { signal: c.signal, ...n ? {} : { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: h, language: t, soul: a }) } });
            if (!f.ok || Number(f.headers.get("content-length")) > 4e6) throw Error("audio");
            if (u = await f.arrayBuffer(), this.clearTimer(this.fetchTimer), this.fetchTimer = null, !l()) return;
            if (u.byteLength < 44 || u.byteLength > 4e6) throw Error("audio");
            this.remember(d, u);
          }
          if (!l()) return;
          if (!o()) {
            s("blocked");
            return;
          }
          await this.playBytes(u, { soul: a, serial: r, report: s, mime: /\.mp3(?:\?|$)/i.test(n || "") ? "audio/mpeg" : "audio/wav" });
        }
        l() && s("ended");
      } catch (h) {
        l() && s(h.name === "NotAllowedError" ? "blocked" : "unavailable");
      } finally {
        l() && (this.clearTimer(this.fetchTimer), this.fetchTimer = null, this.controller = null, this.playing = false, this.clearSource());
      }
    }
    playBytes(e, { soul: t, serial: a, report: n, mime: s = "audio/wav" }) {
      let o = this.audio;
      return this.clearSource(), this.objectURL = this.URL.createObjectURL(new Blob([e], { type: s })), o.src = this.objectURL, o.volume = 1, o.playbackRate = t === "mori" ? 0.94 : t === "bori" ? 1.04 : 1, this.playing = true, new Promise((r, l) => {
        let c, h, d = false, u = () => a === this.serial && !d, f = (m) => {
          d || (d = true, this.clearTimer(c), o.onplaying = o.onended = o.onerror = o.onloadedmetadata = null, h !== void 0 && this.mouth?.stop(h), this.finish === f && (this.finish = null), this.playing = false, o.pause(), m ? l(m) : r());
        };
        this.finish = f, c = this.setTimer(() => f(Error("playback_timeout")), 9e4), o.onended = () => f(), o.onerror = () => f(Error("audio")), o.onplaying = () => {
          u() && n("playing");
        }, o.onloadedmetadata = () => {
          !u() || !Number.isFinite(o.duration) || (this.clearTimer(c), c = this.setTimer(() => f(Error("playback_timeout")), Math.min(18e4, Math.ceil(o.duration / o.playbackRate * 1e3) + 8e3)));
        }, this.mouth && this.decode && Promise.resolve().then(() => this.decode(e.slice(0))).then((m) => {
          !u() || !m || (h = this.mouth.begin(() => o.paused ? null : o.currentTime, t), this.mouth.enqueue(m.getChannelData(0), m.sampleRate, 0, 1, h));
        }).catch(() => {
        });
        try {
          Promise.resolve(o.play()).catch(f);
        } catch (m) {
          f(m);
        }
      });
    }
    dispose() {
      this.stop();
      for (let e of this.preloads.values()) e.controller.abort();
      this.preloads.clear(), this.cache.clear(), this.bytes = 0;
    }
  };
  var fn = (i, e = 0, t = 1) => Math.min(t, Math.max(e, i));
  function zr(i, e) {
    let t = Math.max(1, Math.round(e * 0.02)), a = [];
    for (let n = 0; n < i.length; n += t) {
      let s = 0, o = 0, r = Math.min(i.length, n + t);
      for (let d = n; d < r; d++) {
        let u = i[d];
        s += u * u, d > n && u >= 0 != i[d - 1] >= 0 && o++;
      }
      let l = Math.sqrt(s / (r - n)), c = l < 8e-3 ? 0 : Math.pow(fn((l - 8e-3) / 0.17), 0.65), h = fn(1 - o / Math.max(1, r - n - 1) / 0.22) * 0.8;
      a.push({ open: c, round: h });
    }
    return { frames: a, step: t / e, duration: i.length / e };
  }
  var ma = class {
    constructor({ onFrame: e = () => {
    }, requestFrame: t = (n) => globalThis.requestAnimationFrame?.(n), cancelFrame: a = (n) => globalThis.cancelAnimationFrame?.(n) } = {}) {
      Object.assign(this, { onFrame: e, requestFrame: t, cancelFrame: a }), this.serial = 0, this.segments = [];
    }
    begin(e, t) {
      this.stop();
      let a = this.serial;
      return this.clock = e, this.soul = t, this.active = true, this.open = 0, this.round = 0.4, this.previous = null, this.lastWall = -1 / 0, this.emit({ active: true, open: 0, round: 0.4, soul: t }), this.frame = this.requestFrame((n) => this.tick(n, a)), a;
    }
    enqueue(e, t, a, n = 1, s = this.serial) {
      if (!this.active || s !== this.serial || !e?.length || !Number.isFinite(a)) return;
      let o = zr(e, t);
      this.segments.push({ ...o, start: a, end: a + o.duration / n, rate: n });
    }
    tick(e, t) {
      if (!(!this.active || t !== this.serial)) {
        if (e - this.lastWall >= 24) {
          this.lastWall = e;
          let a = this.clock(), n = { open: 0, round: 0.4 };
          if (Number.isFinite(a)) {
            for (; this.segments.length && this.segments[0].end <= a; ) this.segments.shift();
            let o = this.segments.find((r) => a >= r.start && a < r.end);
            o && (n = o.frames[Math.min(o.frames.length - 1, Math.floor((a - o.start) * o.rate / o.step))]);
          }
          let s = Number.isFinite(a) && Number.isFinite(this.previous) ? fn(a - this.previous, 0.016, 0.1) : 0.033;
          this.previous = a, this.open += (n.open - this.open) * (1 - Math.exp(-s / (n.open > this.open ? 0.025 : 0.055))), this.round += (n.round - this.round) * (1 - Math.exp(-s / 0.06)), n.open || (this.open = 0), this.emit({ active: true, open: this.open, round: this.round, soul: this.soul });
        }
        this.frame = this.requestFrame((a) => this.tick(a, t));
      }
    }
    emit(e) {
      try {
        this.onFrame(e);
      } catch {
      }
    }
    stop(e) {
      e !== void 0 && e !== this.serial || (this.serial++, this.frame !== void 0 && this.cancelFrame(this.frame), this.frame = void 0, this.active = false, this.segments = [], this.emit({ active: false, open: 0, round: 0.4, soul: this.soul }));
    }
  };
  var fa = class {
    constructor({ maxBytes: e = 6 * 1024 * 1024, maxEntries: t = 8 } = {}) {
      this.maxBytes = e, this.maxEntries = t, this.entries = /* @__PURE__ */ new Map(), this.bytes = 0;
    }
    get size() {
      return this.entries.size;
    }
    has(e) {
      return this.entries.has(e);
    }
    get(e) {
      let t = this.entries.get(e);
      if (t) return this.entries.delete(e), this.entries.set(e, t), t.buffer;
    }
    set(e, t) {
      let n = (t.length ?? Math.ceil(t.duration * (t.sampleRate || 24e3))) * (t.numberOfChannels || 1) * 4;
      if (!Number.isSafeInteger(n) || n <= 0 || n > this.maxBytes) return false;
      for (this.delete(e); this.entries.size && (this.bytes + n > this.maxBytes || this.entries.size >= this.maxEntries); ) this.delete(this.entries.keys().next().value);
      return this.entries.set(e, { buffer: t, bytes: n }), this.bytes += n, true;
    }
    delete(e) {
      let t = this.entries.get(e);
      t && (this.bytes -= t.bytes, this.entries.delete(e));
    }
    clear() {
      this.entries.clear(), this.bytes = 0;
    }
  };
  function Ur(i, e = 540) {
    let t = Array.from(i.replace(/[\p{Extended_Pictographic}\uFE0F]/gu, "").trim()), a = [];
    for (; t.length; ) {
      let n = Math.min(e, t.length);
      if (n < t.length) {
        let o = t.slice(0, n).join(""), r = Math.max(o.lastIndexOf(". "), o.lastIndexOf("? "), o.lastIndexOf("! "), o.lastIndexOf("。"), o.lastIndexOf(" "));
        r > e / 2 && (n = Array.from(o.slice(0, r + 1)).length);
      }
      let s = t.splice(0, n).join("").trim();
      s && a.push(s);
    }
    return a;
  }
  var Tt = class {
    constructor({ onMouth: e, audioSession: t, Context: a = globalThis.AudioContext || globalThis.webkitAudioContext, fetchImpl: n = Q, setTimer: s = (...r) => globalThis.setTimeout(...r), clearTimer: o = (...r) => globalThis.clearTimeout(...r) } = {}) {
      Object.assign(this, { audioSession: t, Context: a, fetchImpl: n, setTimer: s, clearTimer: o }), this.serial = 0, this.cache = new fa(), this.preloads = /* @__PURE__ */ new Map(), this.mouth = e ? new ma({ onFrame: e }) : null, this.mediaMouthCache = /* @__PURE__ */ new Map(), this.native = new pa({ fetchImpl: n, setTimer: s, clearTimer: o, mouth: this.mouth, decode: (r) => (this.context || t?.context)?.decodeAudioData(r) }), t && (t.nativeSpeech ?? (t.nativeSpeech = this.native), t.mediaPlayers?.add(this.native));
    }
    preload(e, { language: t = "en", soul: a = "lumi", source: n } = {}) {
      if (this.audioSession?.playbackMode === "media") return this.native.preload(e, { language: t, soul: a, source: n });
      let s = JSON.stringify([e, t, a]);
      if (this.cache.has(s)) return Promise.resolve(null);
      if (this.preloads.has(s)) return this.preloads.get(s).promise;
      let o = new AbortController(), r = { controller: o, dynamic: !n }, l = this.setTimer(() => o.abort(), n ? 3e3 : 8e3);
      for (r.promise = (async () => {
        try {
          let c = await this.fetchImpl(n || "/api/speech", { signal: o.signal, ...n ? {} : { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: e, language: t, soul: a }) } });
          if (!c.ok || Number(c.headers.get("content-length")) > 4e6) throw Error("audio");
          let h = await c.arrayBuffer();
          if (h.byteLength < 44 || h.byteLength > 4e6) throw Error("audio");
          return h;
        } catch {
          return null;
        } finally {
          this.clearTimer(l);
        }
      })(), this.preloads.set(s, r); this.preloads.size > 8; ) {
        let c = this.preloads.keys().next().value;
        this.preloads.get(c).controller.abort(), this.preloads.delete(c);
      }
      return r.promise;
    }
    cancelPrefetches() {
      this.native.cancelPrefetches();
      for (let [e, t] of this.preloads) t.dynamic && (t.controller.abort(), this.preloads.delete(e));
    }
    prepare() {
      if (this.audioSession?.playbackMode === "media") return this.native.prepare();
      try {
        if (!this.Context) return Promise.resolve(false);
        (!this.context || this.context.state === "closed") && (this.context = this.audioSession?.getContext() || new this.Context());
        let e = this.context;
        if (this.unlockedContext !== e) {
          let t = e.createBufferSource();
          t.buffer = e.createBuffer(1, 1, e.sampleRate), t.connect(this.audioSession?.getOutput() || e.destination), t.start(), t.onended = () => t.disconnect(), this.unlockedContext = e;
        }
        return e.state === "running" ? Promise.resolve(true) : Promise.resolve(e.resume()).then(() => e.state === "running", () => false);
      } catch {
        return Promise.resolve(false);
      }
    }
    stop() {
      if (this.audioSession?.setPlayback?.(this, false), this.serial++, this.native.stop(), this.mouth?.stop(), this.controller?.abort(), this.controller = null, this.streamStop?.(), this.clearTimer(this.timer), this.clearTimer(this.playTimer), this.source) {
        this.source.onended = null;
        try {
          this.source.stop(), this.source.disconnect();
        } catch {
        }
        this.source = null;
      }
      this.finishPlayback?.(), this.finishPlayback = null;
    }
    async playStream(e, { soul: t, valid: a, report: n, received: s }) {
      let o = this.context, r = e.body.getReader(), l = new TextDecoder(), c = /* @__PURE__ */ new Set(), h = t === "mori" ? 0.94 : t === "bori" ? 1.04 : 1, d = "", u = 0, f = null, m = false, g = false, b = o.currentTime + 0.08, F, w, C, R = [], z = 0, re = new Promise((x) => w = x), q = () => {
        C !== void 0 && this.mouth?.stop(C), this.clearTimer(F), r.cancel().catch(() => {
        });
        for (let x of c) {
          x.onended = null;
          try {
            x.stop(), x.disconnect();
          } catch {
          }
        }
        c.clear(), w(), this.streamStop === q && (this.streamStop = null);
      };
      this.streamStop = q;
      let I = (x) => {
        let O = JSON.parse(x);
        if (O.error || m) throw new Error("invalid_audio");
        if (O.done) {
          m = true;
          return;
        }
        if (O.rate !== 24e3 || typeof O.audio != "string" || !O.audio || O.audio.length > 6e6) throw new Error("invalid_audio");
        let N = globalThis.atob(O.audio);
        if (u += N.length, u > 4e6) throw new Error("invalid_audio");
        let _ = new Uint8Array(N.length + (f === null ? 0 : 1)), X = 0;
        f !== null && (_[X++] = f);
        for (let be of N) _[X++] = be.charCodeAt(0);
        f = _.length % 2 ? _.at(-1) : null;
        let U = Math.floor(_.length / 2);
        if (!U) return;
        let A = o.createBuffer(1, U, 24e3), Be = A.getChannelData(0), Ta = new DataView(_.buffer);
        for (let be = 0; be < U; be++) Be[be] = Ta.getInt16(be * 2, true) / 32768;
        z += U, z * 4 > this.cache.maxBytes ? R = null : R?.push(Be);
        let Me = o.createBufferSource();
        Me.buffer = A, Me.playbackRate.value = h, Me.connect(this.audioSession?.getOutput() || o.destination), c.add(Me), Me.onended = () => {
          Me.onended = null, Me.disconnect(), c.delete(Me), m && !c.size && w();
        }, b = Math.max(b, o.currentTime + 0.03), g || (C = this.mouth?.begin(() => o.state === "running" ? o.currentTime : null, t)), this.mouth?.enqueue(Be, 24e3, b, h, C), Me.start(b), b += U / 24e3 / h, g || (g = true, n("playing"));
      };
      try {
        for (; a() && !m; ) {
          let O = await r.read();
          if (!a()) return;
          if (O.done) break;
          if (d += l.decode(O.value, { stream: true }), d.length > 6e6) throw new Error("invalid_audio");
          let N;
          for (; (N = d.indexOf(`
`)) !== -1; ) {
            let _ = d.slice(0, N).trim();
            d = d.slice(N + 1), _ && I(_);
          }
        }
        if (d += l.decode(), d.trim() && I(d.trim()), !a()) return;
        if (!m || !g || f !== null) throw new Error("incomplete_audio");
        s(), r.cancel().catch(() => {
        }), c.size || w();
        let x = false;
        if (F = this.setTimer(() => {
          x = true, q();
        }, Math.max(0, b - o.currentTime) * 1e3 + 8e3), await re, x) throw new Error("playback_timeout");
        if (a() && R) {
          let O = o.createBuffer(1, z, 24e3), N = O.getChannelData(0), _ = 0;
          for (let X of R) N.set(X, _), _ += X.length;
          return O;
        }
      } finally {
        q(), r.releaseLock();
      }
    }
    async speak(e, { language: t = "en", soul: a = "lumi", source: n, onState: s = () => {
    } } = {}) {
      this.stop();
      let o = this.serial, r = () => o === this.serial, l = (f) => {
        r() && (this.audioSession?.setPlayback?.(this, ["loading", "playing"].includes(f)), s(f));
      }, c = Ur(e);
      if (!c.length) {
        l("ended");
        return;
      }
      if (l("loading"), this.audioSession?.playbackMode === "media") return this.native.speak(c, { language: t, soul: a, source: n, report: l });
      if (!this.context) {
        l("blocked");
        return;
      }
      if (this.context.state !== "running") {
        let f;
        try {
          await Promise.race([this.audioSession?.inputs.size ? this.audioSession.recover() : this.context.resume(), new Promise((m) => {
            f = this.setTimer(m, this.audioSession?.inputs.size ? 1e4 : 1500);
          })]);
        } catch {
        } finally {
          this.clearTimer(f);
        }
        if (!r()) return;
        if (this.context.state !== "running") {
          l("blocked");
          return;
        }
      }
      let h = this.context, d = new AbortController();
      this.controller = d;
      let u;
      try {
        for (let f of c) {
          if (!r()) return;
          let m = JSON.stringify([f, t, a]), g = this.cache.get(m);
          if (!g && (n || this.preloads.has(m))) {
            let b = await (this.preloads.get(m)?.promise || this.preload(f, { language: t, soul: a, source: n }));
            if (!r()) return;
            if (b) {
              try {
                g = await h.decodeAudioData(b.slice(0));
              } catch {
              }
              if (!r()) return;
            }
            g && this.cache.set(m, g);
          }
          if (!g) {
            u = this.timer = this.setTimer(() => d.abort(), 35e3);
            let b = await this.fetchImpl("/api/speech/stream", { method: "POST", headers: { "Content-Type": "application/json" }, signal: d.signal, body: JSON.stringify({ text: f, language: t, soul: a }) });
            if (!b.ok) throw new Error("speech_unavailable");
            if (!r()) {
              b.body?.cancel().catch(() => {
              });
              return;
            }
            if (b.headers.get("content-type")?.includes("application/x-ndjson")) {
              let w = await this.playStream(b, { soul: a, valid: r, report: l, received: () => this.clearTimer(u) });
              w && r() && this.cache.set(m, w);
              continue;
            }
            let F = await b.arrayBuffer();
            if (!r()) return;
            if (F.byteLength > 4e6) throw new Error("invalid_audio");
            if (g = await h.decodeAudioData(F), this.clearTimer(u), !r()) return;
            this.cache.set(m, g);
          }
          if (h.state !== "running") {
            l("blocked");
            return;
          }
          await new Promise((b, F) => {
            let w = h.createBufferSource();
            this.source = w, w.buffer = g, w.playbackRate.value = a === "mori" ? 0.94 : a === "bori" ? 1.04 : 1, w.connect(this.audioSession?.getOutput() || h.destination);
            let C, R, z = () => {
              R !== void 0 && this.mouth?.stop(R), this.clearTimer(C), w.onended = null, w.disconnect(), this.source === w && (this.source = null), this.finishPlayback === z && (this.finishPlayback = null), b();
            };
            this.finishPlayback = z, w.onended = z, C = this.playTimer = this.setTimer(() => {
              w.onended = null, F(new Error("playback_timeout"));
              try {
                w.stop();
              } catch {
              }
              z();
            }, Math.ceil(g.duration / w.playbackRate.value * 1e3) + 8e3);
            try {
              R = this.mouth?.begin(() => h.state === "running" ? h.currentTime : null, a), this.mouth?.enqueue(g.getChannelData?.(0), g.sampleRate || h.sampleRate, h.currentTime, w.playbackRate.value, R), w.start(), l("playing");
            } catch (re) {
              R !== void 0 && this.mouth?.stop(R), this.clearTimer(this.playTimer), F(re);
            }
          });
        }
        l("ended");
      } catch {
        r() && l(this.context?.state !== "running" ? "blocked" : "unavailable");
      } finally {
        this.clearTimer(u), this.timer === u && (this.timer = null), this.controller === d && (this.controller = null);
      }
    }
    async followMedia(e, t, a) {
      if (!this.mouth || !this.context) return;
      let n = this.serial, s = () => n === this.serial, o = new AbortController();
      this.controller = o;
      let r = this.setTimer(() => o.abort(), 5e3);
      try {
        let l = this.mediaMouthCache.get(t);
        if (!l) {
          let h = await this.fetchImpl(t, { signal: o.signal });
          if (!h.ok || Number(h.headers.get("content-length")) > 4e6) return;
          let d = await h.arrayBuffer();
          if (!s() || d.byteLength > 4e6 || (l = await this.context.decodeAudioData(d), !s())) return;
          for (this.mediaMouthCache.set(t, l); this.mediaMouthCache.size > 8; ) this.mediaMouthCache.delete(this.mediaMouthCache.keys().next().value);
        }
        if (!s() || e.ended) return;
        let c = this.mouth.begin(() => e.paused || e.ended || e.readyState < 3 ? null : e.currentTime, a);
        this.mouth.enqueue(l.getChannelData?.(0), l.sampleRate || this.context.sampleRate, 0, 1, c);
      } catch {
      } finally {
        this.clearTimer(r), this.controller === o && (this.controller = null);
      }
    }
    dispose() {
      this.stop(), this.audioSession?.mediaPlayers?.delete(this.native), this.native.dispose(), this.cache.clear(), this.mediaMouthCache.clear();
      for (let t of this.preloads.values()) t.controller.abort();
      this.preloads.clear();
      let e = this.context;
      this.context = null, e && !this.audioSession && e.close().catch(() => {
      });
    }
  };
  function yo(i, e, t = Date.now()) {
    if (!i || ![i.lat, i.lon, i.accuracy, i.time].every(Number.isFinite) || Math.abs(i.lat) > 90 || Math.abs(i.lon) > 180 || i.accuracy < 0 || i.accuracy > 60 || t - i.time > 3e4 || i.time - t > 5e3) return null;
    let a = Ut.map((s) => ({ place: s, distance: Ei(i, s) })).sort((s, o) => s.distance - o.distance)[0], n = { observedAt: i.time, accuracyMeters: Math.round(i.accuracy) };
    return Number.isFinite(e) && e >= 0 && e <= 90 && (n.speedKmh = Math.round(e * 10) / 10), a && a.distance <= 2e3 && (n.placeId = a.place.id, n.distanceMeters = Math.round(a.distance)), n;
  }
  var Qr = ["purple_vehicle", "colorful_vehicle", "trees", "river", "cafe_sign", "food_sign", "building", "other", "unclear"], ga = class {
    constructor({ cooldownMs: e = 45e3, repeatMs: t = 18e4 } = {}) {
      this.cooldownMs = e, this.repeatMs = t, this.lastSpoken = -1 / 0, this.seen = /* @__PURE__ */ new Map();
    }
    accept(e, t = Date.now()) {
      return !e || e.shouldSpeak !== true || !Qr.includes(e.scene) || e.scene === "unclear" || !Number.isFinite(e.confidence) || e.confidence < 0.7 || typeof e.reply != "string" || !e.reply.trim() || t - this.lastSpoken < this.cooldownMs || t - (this.seen.get(e.scene) ?? -1 / 0) < this.repeatMs ? false : (this.lastSpoken = t, this.seen.set(e.scene, t), true);
    }
  };
  var nt = { ko: { start: "AI 관찰 켜기", stop: "AI 관찰 끄기", notice: "켜면 현재 카메라의 축소 이미지 1장을 약 20초 간격으로 Qwen에 보내요. 연속 영상은 보내지 않고, 이 사이트에 분석 이미지를 저장하지 않아요.", off: "AI 관찰 꺼짐 · 영상은 전송되지 않아요.", checking: "AI 연결을 확인하고 있어요…", watching: "장면을 살펴보고 있어요…", quiet: "아직 이야기할 만한 장면을 찾지 못했어요.", waiting: "다음 새로운 장면을 기다려요.", paused: "대화나 재생이 끝나면 다시 살펴볼게요.", not_configured: "AI 관찰에는 서버의 Qwen API Key가 필요해요.", provider_auth: "Qwen 키와 영상 모델 접근 권한을 확인해주세요.", provider_quota: "Qwen 사용 한도를 확인해주세요. 관찰을 멈췄어요.", rate_limited: "체험의 사용 한도에 도달해 관찰을 멈췄어요.", failed: "장면을 분석하지 못해 관찰을 멈췄어요. 다시 켤 수 있어요.", camera: "먼저 카메라를 켜주세요.", reply: "AI가 본 장면 · 인식은 틀릴 수 있어요.", listen: "다시 듣기 ♪" }, en: { start: "Enable AI observation", stop: "Stop AI observation", notice: "When enabled, a small camera image is sent to Qwen about every 20 seconds. No continuous video is sent, and this site does not save analysis images.", off: "AI observation off · No images sent.", checking: "Checking the AI connection…", watching: "Looking at this scene…", quiet: "Nothing clear to comment on yet.", waiting: "Waiting for a new scene to share.", paused: "I’ll look again after the conversation or playback.", not_configured: "AI observation needs a Qwen API key on the server.", provider_auth: "Check the Qwen key and access to the vision model.", provider_quota: "Qwen quota unavailable. Observation stopped.", rate_limited: "The demo limit was reached. Observation stopped.", failed: "Could not analyze the scene. Observation stopped; you can enable it again.", camera: "Turn on the camera first.", reply: "AI scene observation · Recognition may be wrong.", listen: "Read again ♪" }, zh: { start: "开启 AI 观察", stop: "停止 AI 观察", notice: "开启后约每 20 秒截取一张缩小的相机画面发送给千问。不传连续视频，本站不保存分析用图片。", off: "AI 观察已关闭，不会发送画面。", checking: "正在检查 AI 连接…", watching: "正在观察眼前的场景…", quiet: "暂时没有发现足够清晰、适合说起的内容。", waiting: "正在等待值得分享的新场景。", paused: "等聊天或语音播放结束后再观察。", not_configured: "AI 观察需要先在服务器配置千问 API Key。", provider_auth: "请检查千问密钥及视觉模型的使用权限。", provider_quota: "千问额度暂不可用，已停止观察。", rate_limited: "已达到演示使用限额，观察已停止。", failed: "这次未能分析画面，已停止观察，可以再次开启。", camera: "请先开启摄像头。", reply: "AI 对画面的观察，识别可能出错。", listen: "再听一次 ♪" } };
  nt.ko.provider_not_activated = "Model Studio 서비스가 아직 활성화되지 않았어요. 관리자 계정에서 해당 지역 서비스를 활성화해주세요.";
  nt.en.provider_not_activated = "Model Studio is not activated for this account and region. Ask the site owner to activate it.";
  nt.zh.provider_not_activated = "该账号对应地域的 Model Studio 服务尚未开通，请管理员到阿里云控制台完成开通。";
  function gn(i) {
    if (!i || i.readyState < 2 || !i.videoWidth || !i.videoHeight) throw new Error("camera");
    let e = document.createElement("canvas"), t = Math.min(1, 640 / Math.max(i.videoWidth, i.videoHeight));
    e.width = Math.max(1, Math.round(i.videoWidth * t)), e.height = Math.max(1, Math.round(i.videoHeight * t)), e.getContext("2d").drawImage(i, 0, 0, e.width, e.height);
    let a = e.toDataURL("image/jpeg", 0.65);
    if (a.length > 65e4) throw new Error("invalid_image");
    return a;
  }
  var ya = class {
    constructor({ capture: e, getContext: t = () => ({}), canObserve: a = () => true, onState: n = () => {
    }, onReply: s = () => {
    }, fetchImpl: o = Q, intervalMs: r = 2e4, timeoutMs: l = 3e4, setTimer: c = (...u) => globalThis.setTimeout(...u), clearTimer: h = (...u) => globalThis.clearTimeout(...u), now: d = Date.now } = {}) {
      Object.assign(this, { capture: e, getContext: t, canObserve: a, onState: n, onReply: s, fetchImpl: o, intervalMs: r, timeoutMs: l, setTimer: c, clearTimer: h, now: d }), this.active = false, this.epoch = 0, this.controller = null, this.timer = null, this.gate = new ga();
    }
    stop() {
      this.active = false, this.epoch++, this.clearTimer(this.timer), this.controller?.abort(), this.controller = null, this.onState("off");
    }
    async request(e, t, a) {
      let n = new AbortController();
      this.controller = n;
      let s = this.setTimer(() => n.abort(), this.timeoutMs);
      try {
        let o = await this.fetchImpl(e, { ...t, signal: n.signal });
        if (a !== this.epoch) throw new Error("cancelled");
        let r = await o.json();
        if (!o.ok) throw new Error(r.error || "failed");
        return r;
      } finally {
        this.clearTimer(s), this.controller === n && (this.controller = null);
      }
    }
    async start(e, t) {
      this.stop(), this.active = true, this.soul = e, this.language = Qt(t);
      let a = this.epoch;
      this.onState("checking");
      try {
        if (!(await this.request("/api/chat/status", { cache: "no-store" }, a)).configured) throw new Error("not_configured");
        a === this.epoch && await this.tick(a);
      } catch (n) {
        a === this.epoch && (this.stop(), this.onState(n.message));
      }
    }
    async tick(e = this.epoch) {
      if (!(!this.active || e !== this.epoch)) try {
        if (!this.canObserve()) {
          this.onState("paused");
          return;
        }
        let t = this.capture();
        this.onState("watching");
        let a = await this.request("/api/vision", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ soul: this.soul, language: this.language, image: t, context: this.getContext() }) }, e);
        if (e !== this.epoch || !this.active) return;
        if (a.soul !== this.soul) throw new Error("failed");
        if (!this.canObserve()) {
          this.onState("paused");
          return;
        }
        this.gate.accept(a, this.now()) ? (this.onState("reply"), this.onReply(a, this.language)) : this.onState(a.shouldSpeak ? "waiting" : "quiet");
      } catch (t) {
        e === this.epoch && (this.stop(), this.onState(t.message));
      } finally {
        this.active && e === this.epoch && (this.timer = this.setTimer(() => this.tick(e), this.intervalMs));
      }
    }
  };
  var Gr = `
이 자전거의 친구|This bicycle’s companion|这辆自行车的伙伴
작은 인사로,|A little hello.|一声招呼，
시작되는 여정.|A different ride.|开启一段旅程。
자전거의 QR을 비추고, 오늘의 동반자를 만나세요.|Scan your bicycle’s QR to meet your companion.|扫描自行车二维码，遇见今天的伙伴。
아직 만나지 않은 작은 친구|A little friend, waiting to meet you|一个小伙伴，正等着与你相遇
QR을 사각형 안에 맞춰주세요.|Keep the QR inside the frame.|将二维码对准取景框。
버튼을 누르면 카메라가 켜져요.|Tap to turn on your camera.|点击按钮开启相机。
나의 라이딩 일기|My ride diary|我的骑行日记
앱 설정|App settings|应用设置
설정 닫기|Close settings|关闭设置
인터페이스 언어|Interface language|界面语言
음성 언어|Voice language|语音语言
기존 QR 코드|Original QR codes|原二维码
프로젝트 소개|About the project|关于项目
QR 인식을 불러오지 못했어요. 스캔 버튼을 눌러 다시 시도해주세요.|Could not load QR recognition. Tap Scan to try again.|二维码识别未能加载，请点击扫码按钮重试。
카메라 권한 요청이 지연돼요. 권한 안내를 확인한 뒤 다시 눌러주세요.|The camera permission request is taking longer. Check the permission prompt, then try again.|相机权限请求超时，请检查权限提示后重试。
카메라 화면을 시작하지 못했어요. 다시 켜기를 눌러주세요.|Could not start the camera preview. Tap to try again.|相机预览未能启动，请点击重试。
소울 꾸미기|Adjust your Soul|调整角色
앱 설치 / 업데이트|Install / Update|安装／更新
앱 설치 안내|App installation|应用安装
VELO SOUL 앱|VELO SOUL app|VELO SOUL 应用
설치하기|Install|安装
설치 안내 닫기|Dismiss installation banner|关闭安装提示

호기심 많은 탐험가|A curious explorer|好奇的探险家
오늘은 어떤 재밌는걸 보러갈까?|What fun things shall we go and see today?|今天去看点什么有趣的东西呢？
처음 가는 길도 궁금한 세상을 발견하는 게 좋아요. 언제나 먼저 달리며 새로운 곳을 찾아내는 모험가예요.|Even an unfamiliar road is full of discoveries. An eager little explorer, always curious about what comes next.|喜欢在陌生的路上发现新世界，总是好奇前方还有什么的探险家。
내려서 주변을 구경해요|Hops off to look around|下车看看四周
먹보 라이더|A foodie rider|贪吃的骑行伙伴
오늘은 어떤 맛있는걸 먹으러갈까?|What delicious things shall we go and eat today?|今天去吃点什么好吃的呢？
달리는 것도 좋지만, 맛있는 걸 발견하는 게 더 좋아요. 라이딩 코스의 맛집과 카페를 찾아내는 든든한 친구예요.|Riding is lovely, but discovering something delicious is even better. A warm friend with a soft spot for bread and café breaks.|喜欢骑行，更喜欢发现美食。惦记面包和咖啡馆的可靠伙伴。
가방에서 빵을 꺼내 먹어요|Takes bread from the bag for a snack|从包里拿出面包吃
느긋한 힐링 라이더|An easygoing companion|悠闲的治愈系伙伴
오늘은 네 속도에 맞춰 함께 갈게.|We can take things at your pace today.|今天，就按照你舒服的速度一起走吧。
빨리 가는 것보다 천천히, 즐겁게 달리는 걸 좋아해요. 좋은 풍경, 시원한 바람, 여유로운 시간을 함께하는 편안한 친구예요.|Happiest taking the scenic, unhurried way. A gentle friend for fresh air, quiet company and an occasional nap.|比起赶路，更喜欢慢慢享受风景、清风和闲暇时光，也爱打个小盹。
누워서 잠깐 잠들어요|Lies down for a little nap|躺下来睡一会儿
날씨가 좋으니 천천히가자|The weather is lovely, so let’s take it slowly.|天气这么好，我们慢慢走吧。
오늘은 그냥 쉬면 안되?|Could we just take a rest today?|今天就休息一下，不行吗？
이 친구의 이야기|About this soul|它的故事
QR 코드 · PNG 저장|QR code · Save PNG|二维码 · 下载 PNG
우리의 길은 여기서 시작돼요.|Our path starts here.|我们的路，从这里开始。
GPS를 켜면 함께 간 길이 그려져요.|Turn on GPS to trace our journey.|开启 GPS，画下我们一起走过的路。
작은 여정이 남길 선을 기다려요.|A little journey, waiting to unfold.|等一段小小的旅程，留下线条。
실제 궤적 · 도로 지도 아님|GPS trace · not a street map|实际轨迹 · 非街道地图
위치 기록 대기|Waiting for GPS|等待定位记录
시작|Start|出发
지금|Now|现在

나는 이 자전거에 머물러.|This bicycle is where I stay.|我住在这辆自行车里。
오늘의 한 장면은 너와 함께하고 싶어.|I'd like to share a little of today with you.|想和你一起，遇见今天的一个瞬间。
함께 출발하기|Let's go together|和它一起出发
다른 만남 방식과 권한 안내|Other ways to meet & permissions|其他见面方式与权限说明
시작하면 카메라·마이크·위치를 요청해요. 음성과 AI 관찰 장면은 Qwen으로 보내요.|Starting requests camera, microphone and location. Voice and AI-observed frames go to Qwen.|开始后会请求相机、麦克风和定位权限；语音与 AI 观察画面将发送给千问。
잠깐 멈춘 뒤 시작해요. 달리는 동안에는 목소리로 함께해요.|Start while stopped. Once you're riding, let our voices keep you company.|停稳后再开始。骑行途中，让声音陪着你。
자전거에 머무는 작은 영혼들.|Little souls, each with a bicycle to call home.|每辆自行车里，住着一个小小的灵魂。
당신과 나눌 오늘의 한 장면을 기다려요.|Waiting to share a small moment of your day.|等你一起，遇见今天的某个瞬间。
저마다의 성격, 저마다의 이야기.|A different character. A different story.|不同的性格，各自的故事。
여정은 끝나도, 작은 이야기는 자전거에 남아요.|The ride ends. A little story can stay with the bicycle.|旅程会结束，一点故事可以留在车上。
원한다면 다음 만남을 위해 한마디를 맡겨 주세요.|If you like, leave a thought for the next meeting.|愿意的话，留一句话给下一次相遇。

기록 더 보기|Load more journeys|加载更多旅程
사진 더 보기|Show more photos|显示更多照片
기록을 불러오지 못했어요. 다시 시도해주세요.|Could not load journeys. Please try again.|未能加载旅程，请重试。
다시 시도|Try again|重试
사진 다시 저장|Download photo again|重新下载照片
저장 ↓|Save ↓|保存 ↓
사진을 누르면 다시 저장할 수 있어요.|Tap a photo to download it again.|点击照片可重新下载。
사진 다운로드를 요청했어요. 휴대폰의 다운로드 또는 파일 앱을 확인해주세요.|Photo download requested. Check Downloads or Files on your phone.|已请求下载照片，请查看手机的“下载”或“文件”。
사진 다운로드를 시작하지 못했어요. 사진을 다시 눌러주세요.|Could not start the download. Tap the photo to try again.|未能开始下载，请点击照片重试。
사진을 찍지 못했어요. 카메라가 준비되면 다시 눌러주세요.|Could not capture a photo. Try again when the camera is ready.|未能拍摄，请等相机就绪后重试。
촬영한 사진은 기기에 다운로드하고, 여정의 사진 미리보기와 GPS 경로는 이 브라우저에 보관해요. 다른 사람에게 자동으로 공유되지 않아요.|Captured photos download to your device. Journey photo previews and GPS trails stay in this browser and are not shared automatically.|抓拍照片下载到本机，旅程照片预览和 GPS 轨迹保存在本浏览器，不会自动分享。
위치·카메라·마이크 권한을 요청해요. 말하면 자동으로 Qwen에 보내고 음성으로 답해요. 화면·장소 정보도 함께 사용해요. GPS 허용 후 약 2km 격자 위치로 주변 날씨를 자동 조회해요.|Allow location, camera and microphone. Speak to send automatically to Qwen and hear a reply using scene and place context. GPS permission also enables automatic local weather using an approximate 2 km location grid.|允许定位、相机和麦克风，说完自动发送给千问并语音回答，同时结合画面和地点。允许 GPS 后使用约 2 公里网格位置自动查询当地天气。
등록한 서울 장소 3곳은 GPS로 감지해요. AI 관찰을 켜면 카메라 장면을 분석해요. GPS를 켜면 주변 날씨를 자동 조회해요. 그 외 주변 검색과 자전거의 초대는 시뮬레이션이에요. 소울은 2D 느낌의 회전 가능한 3D 캐릭터이며 실제 공간에 고정되지 않아요.|GPS detects 3 curated Seoul places and automatically checks local weather. AI observation analyzes camera scenes when enabled. Other nearby searches and bike invitations are simulated. Souls are rotatable, cel-shaded 3D characters on screen without spatial tracking.|GPS 可检测已收录的首尔 3 处地点并自动查询当地天气。开启 AI 观察后分析相机画面，其他周边搜索和自行车邀约仍为模拟。灵魂是可旋转的三渲二角色，没有空间追踪。
카메라는 버튼을 누른 뒤에만 켜집니다. 촬영 버튼을 누르면 사진 다운로드를 요청해요. 사진 미리보기와 위치 기록은 이 브라우저에 보관하며 서버로 전송하지 않습니다. 대화 글·장소·날씨 요약은 Alibaba Cloud Qwen으로 전달됩니다. GPS를 켜면 날씨 조회를 위해 약 2km 격자 위치를 서버와 Open-Meteo에 보내며 정확한 좌표는 보내지 않습니다. AI 관찰을 켜면 분석용 카메라 이미지도 Qwen으로 보내며, 이 사이트에는 저장하지 않습니다. 카메라와 음성 대화를 켜면 마이크를 사용해요. 음성은 서버를 거쳐 Qwen에서 인식하며 녹음 파일은 저장하지 않아요. 답변 중에도 “잠깐” 명령을 듣습니다.|The camera starts after you tap a button. The shutter requests a photo download to your device. Photo previews and recorded trails stay in this browser. Chat text and place/weather summaries go to Alibaba Cloud Qwen. With GPS enabled, an approximate 2 km location grid goes to our server and Open-Meteo for weather; exact coordinates stay on your device. AI observation sends camera frames to Qwen without saving them on this site. Voice conversation uses the microphone and Qwen speech recognition via our server; recordings are not saved. You can say “stop” during a reply to interrupt.|点击按钮后才会开启相机，抓拍后会请求下载照片到本机，照片预览与轨迹保存在本浏览器。对话文字和地点、天气摘要发送给阿里云千问。开启 GPS 后会将约 2 公里网格位置发送到本站及 Open-Meteo 查询天气，不发送精确坐标。AI 观察将画面发送给千问，本站不保存分析图。语音对话通过本站调用千问识别，不保存录音；回答时可说“等一下”打断。
GPS 허용 후 약 2km 격자 위치로 주변 날씨를 자동 조회해요.|GPS permission also enables automatic weather using an approximate 2 km location grid.|允许 GPS 后，会使用约 2 公里网格位置自动查询当地天气。
등록한 서울 장소 3곳 · GPS 허용 후 자동 감지. 대화에는 장소와 날씨 요약을 보내요. 날씨 조회에는 약 2km 격자 위치를 사용해요.|3 curated Seoul places · Automatic after GPS permission. Chat receives place and weather summaries; weather uses an approximate 2 km location grid.|已收录首尔 3 处地点，GPS 授权后自动检测。对话使用地点与天气摘要，天气查询使用约 2 公里网格位置。
GPS를 켜면 주변 날씨를 자동으로 확인해요. 아래 버튼은 별도 시뮬레이션이에요.|GPS automatically checks local weather. The buttons below are separate simulations.|开启 GPS 后自动查询当地天气，下方按钮仍是独立的情景模拟。
GPS를 켜면 주변 날씨를 자동 확인해요. 전체 가게 검색과 근처 자전거 초대는 시뮬레이션이에요. 소울은 2D 느낌의 회전 가능한 3D 캐릭터이며 실제 공간에 고정되지 않아요.|GPS automatically checks local weather. Full shop search and nearby bike invitations are simulated. Souls are rotatable, cel-shaded characters on screen.|GPS 自动获取当地天气。全部店铺搜索与附近自行车邀约仍为模拟，灵魂为屏幕 2D 叠加。
위치·카메라·마이크 권한을 요청해요. 말하면 자동으로 Qwen에 보내고 음성으로 답해요. 화면·장소 정보도 함께 사용해요.|Allow location, camera and microphone. Speak to send automatically to Qwen and hear its reply, using current scene and place context.|允许定位、相机和麦克风。说完自动发送给千问并用语音回答，同时结合当前画面与地点信息。
음성 대화 켜기|Start voice conversation|开启连续语音

위치와 주변 날씨를 함께 확인하고 있어요.|Checking your location and local weather.|正在获取定位和当地天气。
마이크 음성은 Qwen으로 전송돼요. GPS를 허용하면 약 2km 격자 위치로 날씨를 확인해요.|Microphone audio goes to Qwen. With GPS permission, an approximate 2 km grid is used to check local weather.|麦克风语音会发送给千问。允许 GPS 后，使用约 2 公里网格位置查询当地天气。
GPS · 카메라 · 음성 함께 시작|Start live companionship|开启实时陪伴
위치·카메라 권한을 요청하고, 현재 화면과 장소 정보를 Qwen에 보내 목소리로 함께해요.|Allow location and camera. Current frames and place context go to Qwen for spoken companionship.|允许定位和相机，将当前画面与地点信息发送给千问，获得语音陪伴。
함께 시작|Start together|一起出发
카메라 권한을 기다리고 있어요.|Waiting for camera permission.|正在等待相机权限。
최근 촬영 사진|Latest captured photo|刚拍摄的照片
목소리 듣기|Hear my voice|试听声音
순간 담기|Take photo|拍摄

AI 관찰을 켜면 카메라 장면을 분석해요. GPS를 켜면 주변 날씨를 자동으로 확인해요. 주변 가게 검색과 자전거의 초대는 시뮬레이션이에요.|AI observation analyzes camera scenes. GPS automatically checks local weather. Nearby shop searches and bike invitations are simulated.|AI 观察可分析相机画面，GPS 自动获取当地天气。周边店铺搜索与自行车邀约仍为模拟。
대화 글과 장소 정보는 Alibaba Cloud Qwen으로 전달됩니다. AI 관찰을 켜면 분석용 카메라 이미지도 Qwen으로 보내며, 이 사이트에는 저장하지 않습니다.|Chat text and place information go to Alibaba Cloud Qwen. Enabling AI observation also sends camera images to Qwen; this site does not save those analysis images.|对话文字与地点信息会发送给阿里云千问。开启 AI 观察后也会向千问发送相机图片；本站不保存分析用图。
카메라와 음성 대화를 켜면 마이크를 사용해요. 음성은 서버를 거쳐 Qwen에서 인식하며 녹음 파일은 저장하지 않아요. 답변 중에도 “잠깐” 명령을 듣습니다.|Camera with voice uses your microphone. Audio goes through our server to Qwen for recognition; recordings are not saved. “Stop” detection continues during replies.|开启相机语音陪伴后使用麦克风。音频经本站发送给千问识别，不保存录音文件。回答时保留“等一下”的打断监听。
AI 관찰을 켜기 전에는 화면을 서버로 보내지 않아요.|Camera frames stay on your device until you enable AI observation.|开启 AI 观察前，相机画面不会发送到服务器。
카메라의 AI 관찰을 켜면 실제 장면에 반응해요. 아래 버튼은 별도 시뮬레이션이에요.|Enable AI observation in the camera to respond to real scenes. The buttons below are separate simulations.|在相机中开启 AI 观察即可根据真实画面回应；下方按钮是独立的情景模拟。
등장 애니메이션 다시 보기|Replay entrance|重播出场动画
기본 안내 / AI 사용 불가|Preset / AI unavailable|预设台词／AI 暂不可用
Reading with your device voice|Reading with your device voice|正在使用设备声音朗读
등록한 서울 장소 3곳은 GPS로 감지해요. 그 외 주변 검색, 사물 인식, 날씨, 자전거의 초대는 시뮬레이션이에요. 소울은 2D 느낌의 회전 가능한 3D 캐릭터이며 실제 공간에 고정되지 않아요.|GPS detects 3 curated Seoul places. Other nearby searches, object recognition, weather and bicycle invitations are simulations. Souls are rotatable, cel-shaded 3D characters on screen without spatial tracking.|GPS 可检测已收录的首尔 3 处地点；其他周边搜索、相机识物、天气与自行车邀约为模拟。灵魂是 2D 画面叠加，没有空间追踪。
소울과 대화하기 ↗|Chat with your Soul ↗|和灵魂对话 ↗
근처 장소에서 소울이 말해요|Your Soul notices nearby places|靠近地点时灵魂会主动说话
등록한 서울 장소 3곳 · GPS 허용 후 자동 감지. 대화에는 장소·날씨 요약을 보내고, 날씨 조회에는 약 2km 격자 위치를 사용해요.|3 curated Seoul places · Automatic after GPS permission. Chat receives place and weather summaries; weather lookup uses an approximate 2 km location grid.|已收录首尔 3 处地点，GPS 授权后自动检测。对话使用地点与天气摘要，天气查询使用约 2 公里网格位置。
GPS를 켜면 근처 장소를 기다려요.|Enable GPS to notice nearby places.|开启 GPS 后会等待进入地点范围。
위치 없이 상황 테스트|Try without changing your location|不改变真实定位的情景测试
선택한 장소 도착 시뮬레이션|Simulate arrival at this place|模拟到达所选地点
기본 안내 / AI 연결 전|Preset / AI not connected|预设台词／AI 尚未连接

EN · 미국식 영어 · 가볍고 호기심 있게|EN · American · Light & curious|EN · 美式 · 轻快好奇
EN · 영국식 영어 · 느긋하고 부드럽게|EN · British · Calm & gentle|EN · 英式 · 舒缓温柔
EN · 미국식 영어 · 따뜻하고 신나게|EN · American · Warm & animated|EN · 美式 · 热情活泼
듣기|Listen|试听
인사 듣기|Hear my hello|听我打招呼
버튼을 눌러 목소리를 들어보세요.|Tap to hear my voice.|点一下，听听我的声音。
소리를 켜려면 듣기 버튼을 눌러주세요.|Tap a Listen button to enable audio.|请点击试听按钮开启声音。

EN · 미국식 영어 우선 · 가볍고 호기심 있게|EN · American preferred · Light & curious|EN · 优先美式 · 轻快好奇
EN · 영국식 영어 우선 · 느긋하고 부드럽게|EN · British preferred · Calm & gentle|EN · 优先英式 · 舒缓温柔
EN · 미국식 영어 우선 · 따뜻하고 신나게|EN · American preferred · Warm & animated|EN · 优先美式 · 热情活泼
원하는 지역 음성이 없어 다른 영어 음성을 사용해요.|Preferred accent unavailable; using another English voice.|设备缺少目标口音，正在使用其他英语音源。
영어 음원을 사용할 수 없어요. 한국어 음성을 선택하거나 자막으로 체험해주세요.|English audio is unavailable here. Choose Korean audio or use subtitles.|此设备无法使用英语音源。请选择韩语语音或通过字幕体验。
영어 음성을 시작하지 못했어요. 다시 듣거나 한국어 음성을 선택해주세요.|English audio couldn't start. Try again or choose Korean audio.|英语语音未能启动。请重试或选择韩语语音。

화면|UI|界面
음성 언어|Voice language|语音语言
음성|Voice|语音
영어 목소리 재생 중|Playing English audio|正在播放英语语音
이 기기에 영어 읽기 음성이 없어요. 이 상황은 자막으로 체험해요.|This device has no English speech voice. Enjoy this scene with subtitles.|此设备没有英语朗读语音，请通过字幕体验此情景。
기기의 영어 음성으로 읽는 중|Reading with the device's English voice|正在使用设备的英语语音朗读
영어 음성이 선택됐어요.|English voice selected.|已选择英语语音。
한국어 음성이 선택됐어요.|Korean voice selected.|已选择韩语语音。
주 메뉴|Main navigation|主导航
인터페이스 언어|Interface language|界面语言
소울 만나기|Meet the Souls|遇见灵魂
우리의 기록|Our journal|我们的记录
프로젝트 소개|About the project|项目介绍
함께 달리고, 함께 기억해요.|Ride together. Remember together.|一起骑行，一起珍藏。
이동수단에서,|From a bicycle,|从一辆自行车，
곁에 있는 존재로.|to a companion.|到陪在身边的伙伴。
자전거마다 다른 성격의 소울이 살고 있다면, 평범한 라이딩은 어떤 시간이 될까요?|What if every bicycle had a Soul with its own personality? How would an everyday ride feel?|如果每辆自行车都住着一个性格不同的灵魂，平凡的骑行会变成怎样的时光？
우리는 자전거가 자연스러운 동반자로 느껴지는지, 여정이 더 풍부해지는지, 이 경험을 다시 만나고 싶은지 탐색합니다.|We explore whether a bicycle can feel like a natural companion, enrich a journey, and become someone you want to meet again.|我们探索自行车能否成为自然的同行伙伴，让旅程更加丰富，让人期待再次相遇。
이 프로토타입에서 가능한 것|What works in this prototype|原型已实现的功能
실제 카메라 · QR 인식 · 선택적 GPS 기록 · 영어/한국어 음성 · 이 기기에 저장하는 여정 카드|Live camera · QR scanning · Optional GPS tracking · English/Korean audio · Journey cards stored on this device|真实相机 · 二维码识别 · 可选 GPS 记录 · 英语／韩语语音 · 本机旅程卡片
상황을 골라 체험하는 것|Scenarios to try|可选择体验的演示情景
사물 인식, 날씨, 주변 가게, 자전거의 근처 초대는 시뮬레이션입니다. 캐릭터는 화면 위에 나타나는 2D AR 연출이며 공간에 고정되지 않습니다.|Object recognition, weather, nearby shops, and nearby bike invitations are simulated. The character is a 2D overlay, not anchored to the real world.|物体识别、天气、周边店铺和附近自行车邀约均为模拟。角色是屏幕上的 2D AR 叠加，并未固定在现实空间中。
카메라는 버튼을 누른 뒤에만 켜집니다. 촬영 버튼으로 남긴 사진과 위치 기록은 이 브라우저에만 보관하며 서버로 전송하지 않습니다. 마이크는 사용하지 않습니다.|The camera starts only after you tap its button. Photos you capture and location records stay in this browser and are not uploaded. No microphone is used.|相机只会在点击按钮后开启。拍摄的照片和位置记录仅保存在当前浏览器，不上传服务器，也不使用麦克风。
닫기|Close|关闭
오늘은,|Today,|今天，
누구와|who's|和谁
 달릴까요?| coming along?|一起骑行？
오늘, 누구와 달릴까요?|Who will you ride with today?|今天，和谁一起骑行？
같은 길도, 함께하는 소울에 따라 새로운 이야기가 돼요.|The same road becomes a new story with a different Soul.|同一条路，和不同灵魂同行，也会遇见新的故事。
자전거에 깃든 작은 영혼을 만나보세요.|Meet the little Soul living in your bicycle.|来认识住在自行车里的小小灵魂。
자전거 QR 스캔하기|Scan a bike's QR|扫描自行车二维码
QR을 비추면 자전거의 소울이 깨어나요.|Scan the QR to wake your bicycle's Soul.|扫描二维码，唤醒自行车的灵魂。
당신을 기다리는 세 친구|Three friends waiting for you|三个朋友，正在等你
근처 초대 · 데모|Nearby invitations · Demo|附近邀约 · 演示
세 가지 성격의 소울|Three Soul personalities|三种性格的灵魂
호기심 많은 소울|The curious Soul|好奇型灵魂
느긋한 소울|The easygoing Soul|悠闲型灵魂
먹보 소울|The foodie Soul|吃货型灵魂
호기심형|Curious|好奇型
여유형|Easygoing|悠闲型
먹보형|Foodie|吃货型
저 모퉁이 너머엔 뭐가 있을까?|I wonder what's around that corner.|那个转角后面，会有什么呢？
서두르지 않아도 괜찮아. 나랑 갈래?|No need to hurry. Want to ride with me?|不用着急。要和我一起走吗？
맛있는 이야기는 내가 준비했어!|I've got some delicious stories ready!|美味的故事，我已经准备好啦！
작은 발견에도 눈을 반짝이는 친구|A friend who lights up at little discoveries|连小小发现都会让它眼睛发亮的朋友
바람과 햇살의 속도를 아는 친구|A friend in tune with the breeze and sunshine|懂得风和阳光节奏的朋友
골목마다 맛있는 상상을 하는 친구|A friend who finds tasty possibilities everywhere|每条巷子都能勾起美食想象的朋友
QR 저장하기|Save QR|保存二维码
QR로 깨우고|Wake them with a QR|用二维码唤醒
목소리로 함께하고|Ride with their voice|听着声音同行
우리의 기록으로 남아요|Keep a shared memory|留下我们的记录
단순히 빌리는 자전거가 아니라, 다시 만나고 싶은 동반자.|A bicycle to borrow. A companion to meet again.|不只是租来的自行车，更是期待再次相遇的伙伴。
세 친구의 성격과 작은 초대를 먼저 체험해보세요.|Get to know the three friends and their invitations.|先来体验三位朋友的性格与小小邀约。
소울 만나기로|Back to Souls|返回灵魂列表
01 만나기|01 Meet|01 相遇
02 함께 달리기|02 Ride together|02 一起骑行
03 기억 남기기|03 Remember|03 留下回忆
자전거 안에,|Inside your bicycle,|自行车里，
작은 친구가 있어요.|a little friend awaits.|住着一个小伙伴。
QR이 연결해 준 오늘의 동반자. 카메라를 열면, 소울이 당신의 세상 위로 살짝 고개를 내밀어요.|Your QR has found today's companion. Open the camera and let your Soul peek into your world.|二维码为你找到了今天的伙伴。打开相机，灵魂会悄悄探头，来到你的世界。
카메라와 음성으로 소울 만나기|Meet with camera + voice|相机＋语音陪伴
카메라 없이 미리 만나기|Preview without a camera|无需相机，先见一面
다음 화면에서 카메라를 켜면 권한을 요청해요.|On the next screen, enabling the camera asks for permission.|在下一页开启相机时，会请求使用权限。
카메라 입장 시 마이크를 켜고, 음성과 AI 관찰 화면을 Qwen에 보내 대화해요. 녹음 파일은 저장하지 않아요.|Entering the camera sends microphone audio and AI observation frames to Qwen. Recordings are not saved.|进入相机后将麦克风声音和 AI 观察画面发送给千问，不保存录音文件。
실시간 후면 카메라|Live rear camera|实时后置相机
자전거의 QR을 비춰주세요|Point at your bike's QR|请对准自行车二维码
당신의 세상으로 초대해요|Invite a Soul into your world|邀请灵魂来到你的世界
카메라를 켜고 세 소울의 QR 코드 중 하나를 화면 안에 담아주세요.|Enable the camera and frame one of the three Soul QR codes.|开启相机，将三个灵魂的任意一个二维码放进画面。
카메라를 켜면 화면 위로 소울이 나타나요.|Enable your camera to meet a Soul on screen.|开启相机，灵魂就会出现在画面上。
VELO SOUL 전용 QR 인식|VELO SOUL QR scanner|VELO SOUL 专属二维码识别
화면 위의 작은 동반자 · 드래그로 돌려보기|Your companion · drag to turn|屏幕上的小伙伴 · 拖动旋转
당신의 세상으로.|into your world.|来到你的世界。
주변이 궁금한 모리는 가장자리에서 빼꼼. 같은 풍경을 바라보는 순간, 우리의 여정이 시작돼요.|Curious Mori peeks in from the edge. Our journey begins when we look at the world together.|好奇的莫里从屏幕边缘探出头。当我们望向同一片风景，旅程就开始了。
서두르지 않는 루루가 천천히 둥둥 떠올라요. 오늘은 서로의 속도에 맞춰 달려볼까요?|Unhurried Lulu gently floats into view. Shall we find a pace that feels right for both of us?|不慌不忙的露露缓缓漂浮出现。今天，要不要按照彼此舒服的速度骑行？
맛있는 상상으로 가득한 포포가 화면 한가운데로 찾아와요. 오늘은 어떤 이야기가 기다릴까요?|Full of delicious daydreams, Popo pops into the center. What stories await today?|满脑子美食想象的波波来到屏幕中央。今天，会有什么故事在等着我们？
버튼을 누르면 브라우저에서 카메라 권한을 요청해요. 영상은 서버로 보내지 않아요.|Tap the button to request camera access. Video is not sent to a server.|点击按钮后，浏览器会请求相机权限。视频不会上传服务器。
카메라 켜기|Enable camera|开启相机
미리보기로 깨우기|Wake in preview|在预览中唤醒
카메라는 아직 꺼져 있어요.|Your camera is still off.|相机尚未开启。
QR 안의 소울을|Shall we wake|要不要唤醒
깨워볼까요?|the Soul in this QR?|二维码里的灵魂？
자전거마다 다른 성격, 다른 색의 QR. 휴대폰 기본 카메라로도 바로 소울의 페이지를 열 수 있어요.|Each bike has its own personality and QR color. Your phone's camera can also open a Soul's page directly.|每辆自行车都有独特的性格和二维码颜色。也可以使用手机自带相机直接扫码进入。
자전거 QR 스캔|Scan a bike QR|扫描自行车二维码
세 가지 소울 중 한 친구를 만나요|Meet one of the three Souls|认识三个灵魂中的一位
카메라 켜고 스캔하기|Enable camera & scan|开启相机并扫码
목록에서 소울 직접 선택하기|Choose from the Soul list|从列表直接选择灵魂
카메라를 켜면 QR 인식을 시작해요.|Enable the camera to start scanning.|开启相机后开始识别二维码。
권한 요청 중…|Waiting for permission…|正在等待授权…
카메라 끄기|Turn camera off|关闭相机
소울 깨우기|Wake your Soul|唤醒灵魂
다시 인사 듣기|Hear the greeting again|再听一次问候
카메라 화면 위에 소울이 나타났어요.|Your Soul is here on the camera view.|灵魂已经出现在相机画面中。
카메라 없는 애니메이션 미리보기예요.|This is an animation preview without a camera.|这是未使用相机的动画预览。
VELO SOUL의 전용 QR 코드를 비춰주세요.|Please scan a VELO SOUL QR code.|请扫描 VELO SOUL 专属二维码。
위치 기록을 켜면 실제 이동 경로가 남아요.|Enable location tracking to record your real route.|开启位置记录，即可留下真实骑行轨迹。
좋아, 출발하자. 나는 네 곁에 있을게.|Let's go. I'll be right here with you.|好，出发吧。我会一直陪在你身边。
GPS로 기록한 이동 궤적|Your recorded GPS trail|GPS 记录的移动轨迹
아직 기록된 이동 경로가 없음|No route recorded yet|尚未记录移动轨迹
아직 그려진 경로가 없어요|No route recorded yet|还没有留下轨迹
GPS를 켜고 함께 달려주세요|Enable GPS and ride together|开启 GPS，一起骑行吧
실제 기록 / 도로 지도 아님|Recorded trail / not a road map|真实轨迹／非道路地图
위치 기록 대기|Waiting for location|等待位置记录
다시 듣기|Listen again|再听一次
카메라 · 순간 담기|Camera · Capture a moment|相机 · 记录瞬间
목소리 쉬기|Pause voice|暂停声音
목소리 켜기|Enable voice|开启声音
우리의 지금|Our ride right now|我们的此刻
함께한 시간|Time together|同行时间
거리 · km|Distance · km|距离 · km
GPS 속도 · km/h|GPS speed · km/h|GPS 速度 · km/h
위치 기록 켜기|Enable GPS tracking|开启位置记录
상황 시뮬레이션|Simulated scenario|情景模拟
카메라로 발견해요|Discover through the camera|通过相机发现世界
날씨와 속도를 느껴요|Feel the weather and pace|感受天气与速度
GPS로 가까운 장소를 만나요|Meet nearby places with GPS|用 GPS 发现已收录的附近地点
실제 영상의 사물을 자동 인식하지 않아요.|Objects in the live video are not automatically recognized.|不会自动识别真实视频中的物体。
GPS를 켜면 주변 날씨와 속도를 자동으로 확인해요.|GPS automatically checks local weather and speed.|开启 GPS 后自动获取当地天气与速度。
가게 정보와 추천은 예시이며 실제 주변 검색이 아니에요.|Shops and recommendations are examples, not live nearby results.|店铺和推荐为示例，并非真实的附近搜索结果。
소울과 고른 순간|Moments with your Soul|和灵魂一起挑选的瞬间
잠깐 멈춰서, 함께 기억할 장면을 담아요.|Pause for a moment and capture a shared memory.|先停下来，拍下值得一起记住的画面。
여정 마치고 기록 남기기|Finish & make a memory|结束旅程，留下记录
주행 중에는 화면 대신 목소리에 귀 기울여요.|While riding, enjoy the voice and keep your eyes on the road.|骑行时聆听声音，视线留在道路上。
위치 기록을 잠시 멈췄어요.|Location tracking is paused.|位置记录已暂停。
이 환경에서는 위치를 사용할 수 없어요. HTTPS 주소를 휴대폰에서 열어주세요.|Location is unavailable here. Open the HTTPS address on your phone.|此环境无法使用定位。请在手机中打开 HTTPS 网址。
위치 권한과 GPS 신호를 기다리고 있어요.|Waiting for location permission and a GPS signal.|正在等待位置授权和 GPS 信号。
이번 체험의 위치 기록 한도에 도달했어요. 지금까지의 경로는 남아 있어요.|This session's tracking limit is reached. Your route so far is kept.|本次体验的位置记录已达上限，已有轨迹仍会保留。
실제 GPS 속도 · 루루의 제안|Live GPS speed · Lulu's suggestion|实际 GPS 速度 · 露露的建议
위치 권한이 꺼져 있어요. 브라우저 사이트 설정에서 허용한 뒤 다시 시도해주세요.|Location access is off. Allow it in your browser's site settings and retry.|位置权限未开启。请在浏览器的网站设置中允许后重试。
위치 신호를 찾지 못했어요. 실외에서 다시 시도해주세요.|No location signal. Please try again outdoors.|未获取到位置信号，请到室外重试。
위치 기록 멈추기|Pause GPS tracking|暂停位置记录
소울과 순간 담기|Capture a moment with your Soul|和灵魂一起记录瞬间
함께 기억할 순간|A moment to remember|一起珍藏的瞬间
카메라 닫기|Close camera|关闭相机窗口
순간 담기|Capture a moment|记录瞬间
잠깐 멈춘 뒤 카메라를 켜주세요.|Stop riding before enabling the camera.|请先停下来，再开启相机。
소울과 함께한 장면을 담았어요.|Your shared moment is captured.|已经记录下和灵魂相伴的瞬间。
오늘 체험에서는|In today's demo,|在今天的体验中，
우리가 골라 담은 장면도 여기 남겨 둘게.|I'll keep the moments we captured here, too.|我们一起拍下的瞬间，也留在这里吧。
오늘은 네가 내 곁에 있었어.|Today, you were by my side.|今天，有你陪在我身边。
고른 시뮬레이션 상황을 바탕으로 쓴 소울의 후기예요.|Your Soul's reflection includes the simulated scenarios you chose.|这篇灵魂感想包含你选择的模拟情景。
이번 여정에는 사진을 담지 않았어요.|No photos were taken on this ride.|本次旅程还没有拍下照片。
소울의 기분 카드|Your Soul's mood card|灵魂心情卡
이미지로 저장|Save as image|保存为图片
기록 삭제|Delete memory|删除记录
길은 끝나도,|The ride ends,|路途结束了，
우리의 이야기는 남아요.|our story stays.|我们的故事还在。
당신의 한마디|Your note|你的一句话
선택 · 160자|Optional · 160 characters|选填 · 160 字
오늘 소울은 어떤 존재로 느껴졌나요?|What did your Soul feel like to you today?|今天，灵魂让你感到它是怎样的存在？
우리의 기록에 남기기|Save to our journal|保存到我们的记录
카드 이미지로 저장|Save the card as an image|将卡片保存为图片
사진과 GPS 경로는 이 브라우저에만 저장돼요. 다른 사람에게 자동으로 공유되지 않아요.|Photos and GPS trails stay in this browser. They are not automatically shared.|照片和 GPS 轨迹仅保存在当前浏览器，不会自动分享给其他人。
기록하지 않고 돌아가기|Return without saving|不保存，直接返回
우리의 기록에 남겼어요.|Saved to our journal.|已保存到我们的记录。
이 브라우저에 저장하지 못했어요. 카드 이미지로 먼저 보관해주세요.|Couldn't save in this browser. Download the card image to keep it.|无法保存到当前浏览器，请先下载卡片图片留存。
우리가 함께한 순간.|The moments we shared.|我们一起经历的瞬间。
소울의 시선으로 남긴 작은 라이딩 일기. 이 기기에서만 볼 수 있어요.|Little ride diaries through your Soul's eyes. Available only on this device.|从灵魂视角留下的小小骑行日记，仅在本机可见。
기억을 불러오는 중…|Loading memories…|正在加载回忆…
첫 번째 이야기를 기다려요.|Your first story awaits.|期待第一个故事。
소울과 함께 달리고, 우리의 순간을 남겨보세요.|Ride with a Soul and keep a moment together.|和灵魂一起骑行，留下属于我们的瞬间。
소울 만나러 가기|Meet a Soul|去遇见灵魂
여정 카드를 만들고 있어요.|Creating your journey card.|正在制作旅程卡片。
위치 기록 없이 함께한 여정|A journey without GPS tracking|未开启位置记录的旅程
기록된 경로 없음|No recorded route|没有记录轨迹
시뮬레이션 상황을 포함한 체험 후기|Reflection includes simulated scenarios|体验感想包含模拟情景
여정 카드 이미지를 저장했어요.|Your journey card image is saved.|旅程卡片图片已保存。
이미지를 만들지 못했어요. 다시 시도해주세요.|Couldn't create the image. Please try again.|无法生成图片，请重试。
아직 저장하지 않은 여정이 있어요. 기록하지 않고 나갈까요?|Your journey hasn't been saved. Leave without saving?|旅程尚未保存。确定不保存就离开吗？
이 기기에 저장한 여정과 사진을 삭제할까요?|Delete this journey and its photos from this device?|删除本机保存的这段旅程和照片吗？
기록을 삭제했어요.|Memory deleted.|记录已删除。
기록을 삭제하지 못했어요.|Couldn't delete this memory.|未能删除记录。
카메라를 껐어요.|Camera turned off.|相机已关闭。
조용히 곁에 있을게.|I'll stay quietly by your side.|我会安静地陪着你。
화면을 떠나 카메라를 껐어요. 다시 켜려면 버튼을 눌러주세요.|The camera stopped when you left the page. Tap to enable it again.|离开页面后，相机已关闭。点击按钮即可重新开启。
카메라 다시 켜기|Restart camera|重新开启相机
화면을 떠나 위치 기록을 멈췄어요. 다시 켜서 이어갈 수 있어요.|Location tracking paused when you left the page. Enable it to continue.|离开页面后，位置记录已暂停。重新开启即可继续。
목소리를 쉬고 있어요.|Voice is paused.|声音已暂停。
목소리를 준비하고 있어요…|Getting the voice ready…|正在准备声音…
소리를 재생하지 못했어요. 다시 듣기를 눌러주세요.|Couldn't play the audio. Tap Listen again.|无法播放声音，请点击“再听一次”。
한국어 목소리 재생 중|Playing Korean audio|正在播放韩语语音
다시 듣기로 목소리를 들을 수 있어요.|Tap Listen again to hear the voice.|点击“再听一次”即可播放声音。
불러오기가 지연돼요. 다시 듣기를 눌러주세요.|Audio is taking a while. Tap Listen again.|音频加载较慢，请点击“再听一次”。
이 기기에 한국어 읽기 음성이 없어요. 이 상황은 자막으로 체험해요.|This device has no Korean speech voice. Enjoy this scene with subtitles.|此设备没有韩语朗读语音，请通过字幕体验此情景。
기기의 한국어 음성으로 읽는 중|Reading with the device's Korean voice|正在使用设备的韩语语音朗读
다시 듣기로 들을 수 있어요.|Tap Listen again to replay.|点击“再听一次”即可重播。
이 기기는 추가 상황의 음성 읽기를 지원하지 않아요. 자막으로 체험해주세요.|This device can't read additional scenarios aloud. Please use the subtitles.|此设备不支持朗读新增情景，请通过字幕体验。
카메라를 지원하는 휴대폰 브라우저에서 HTTPS 주소를 열어주세요. 미리보기로도 체험할 수 있어요.|Open the HTTPS address in a camera-enabled phone browser, or try the preview.|请在支持相机的手机浏览器中打开 HTTPS 网址，也可以先体验预览。
브라우저의 카메라 권한 안내에서 허용을 선택해주세요.|Choose Allow in your browser's camera permission prompt.|请在浏览器的相机权限提示中选择“允许”。
카메라 연결이 끝났어요. 다시 켤 수 있어요.|The camera disconnected. You can enable it again.|相机连接已结束，可以重新开启。
카메라가 켜졌어요.|Your camera is on.|相机已开启。
카메라 사용이 허용되지 않았어요. 주소창의 사이트 설정에서 허용한 뒤 다시 켜주세요.|Camera access wasn't allowed. Enable it in the address bar's site settings, then try again.|相机访问未获允许。请在地址栏的网站设置中允许后重新开启。
사용할 수 있는 카메라가 없어요. 미리보기로 소울을 만나보세요.|No camera is available. Meet your Soul in preview.|没有可用的相机。可以通过预览遇见灵魂。
카메라를 열 수 없어요. 다른 앱에서 사용 중인지 확인해주세요.|Couldn't open the camera. Check whether another app is using it.|无法打开相机，请检查是否被其他应用占用。
카메라를 시작하지 못했어요. 다시 시도하거나 미리보기로 계속해주세요.|Couldn't start the camera. Retry or continue in preview.|相机启动失败，请重试或通过预览继续。
특이한 색의 차|An unusual car color|特别颜色的汽车
보라색 자동차 발견|A purple car!|发现紫色汽车
저 보라색 차 봤어? 포도알이 바퀴를 달고 가는 것 같아! 잠깐 멈춰서 같이 볼까?|See that purple car? Like a grape on wheels! Shall we stop and take a look?|看到那辆紫色的车了吗？像一颗装了轮子的葡萄！要不要停下来一起看看？
보라색 자동차를 상상하며 한참 웃었어.|Imagining a purple car made me smile.|想象着紫色汽车，我们笑了好一会儿。
빛과 그림자|Light and shadow|光与影
나뭇잎 그림자 발견|Leaf shadows|发现树叶的影子
나뭇잎 그림자를 따라 작은 모험을 했어.|We took a little adventure with the leaf shadows.|我们跟着树叶的影子，来了一场小冒险。
빠른 속도|A faster pace|速度有点快
조금만 천천히|A little slower|稍微慢一点
조금 빠르게 달리고 있네. 괜찮다면 우리, 속도를 낮추고 바람을 느껴볼까?|We're going a little fast. How about slowing down and feeling the breeze?|我们骑得有点快啦。要不要慢下来，感受一下风？
서로의 속도를 맞춰 보는 시간이 좋았어.|I liked finding a pace that worked for us both.|喜欢和你一起找到舒服的节奏。
맑은 날씨|A sunny day|晴朗天气
햇살 좋은 오후|A sunny afternoon|阳光明媚的午后
햇살이 참 포근해. 다음에는 강가의 나무 그늘에서 잠깐 쉬어 갈까?|The sunshine feels so warm. Shall we rest in the shade by the river next time?|阳光真暖。下次要不要在河边的树荫下休息一会儿？
따뜻한 햇살과 강가의 그늘을 상상했어.|I imagined warm sunshine and shade by the river.|我想象着温暖的阳光与河畔的树荫。
카페 근처|Near a café|路过咖啡店
골목의 작은 카페|A little alley café|巷子里的小咖啡店
저 골목에 카페가 있다고 상상해 봐! 잠깐 쉬면서 따뜻한 빵 한 입, 어때?|Imagine a café down that alley! How about a break and a bite of warm bread?|想象那条巷子里有一家咖啡店！休息一下，吃一口热面包，怎么样？
작은 카페에서 쉬어 가는 상상을 했어.|I imagined a cozy break at a little café.|我想象着在小咖啡店休息的时光。
배고픈 순간|Feeling hungry|有点饿了
슬슬 출출하지 않아?|Getting hungry yet?|是不是有点饿啦？
빵 이야기를 나누니 평범한 길도 맛있어졌어.|Our bread stories made an ordinary road delicious.|聊起面包，普通的路也变得美味了。
안녕, 나는 이 자전거에 사는 모리야. 네가 보는 풍경을 나도 함께 보고 싶어.|Hey, I'm Mori! I live in this bike. Wanna see what's around the corner?|你好，我是住在这辆自行车里的莫里。我也想和你一起看风景。
방금 나뭇잎 그림자가 바퀴를 따라 움직였어. 이런 작은 발견이 나는 참 좋아.|The leaf shadows were moving with our wheels. I love little discoveries like that.|刚才树叶的影子跟着车轮一起移动呢。我最喜欢这样的小发现了。
나 여기 있어. 잠깐 말 없이 같이 달려도 좋아.|I'm here. We can ride quietly for a while.|我在这里。安静地一起骑一会儿，也很好。
오늘 네 옆에서 달린 시간이 내게는 작은 모험이었어.|Riding beside you today felt like a little adventure.|今天在你身旁骑行的时光，对我来说是一场小小冒险。
호기심이 반짝이는 중|Sparkling with curiosity|好奇心正在闪闪发亮
너와 나란히 달리는 동안 세상이 조금 더 궁금해졌어. 다음엔 어떤 장면을 함께 만나게 될까?|Riding beside you made me even more curious about the world. What will we discover next time?|和你并肩骑行，让我对世界更加好奇。下次又会一起遇见怎样的风景呢？
안녕, 나는 이 자전거에 사는 루루야. 오늘은 네 속도에 맞춰서 같이 갈게.|Hello, I'm Lulu. I live in this bicycle. No rush today. We'll find our own pace.|你好，我是住在这辆自行车里的露露。今天，我会按照你的速度同行。
바람이 잠깐 스쳐 갔네. 아무 말 없이 달리는 시간도 나는 좋아.|A breeze just passed by. I like our quiet moments on the road, too.|刚才有一阵风轻轻吹过。我也喜欢不说话、一起骑行的时光。
응, 조용히 곁에 있을게. 필요하면 다시 불러줘.|Sure, I'll stay quietly beside you. Call me when you need me.|好，我会安静地陪着你。需要时再叫我吧。
같이 달리니 평범한 오후가 조금 따뜻해졌어.|Riding together made an ordinary afternoon feel warmer.|和你一起骑行，让平凡的午后也温暖了一点。
마음까지 느긋해졌어|Feeling peaceful inside|连心情也放松下来了
빠르게 도착하는 것보다 네 곁에 머무는 시간이 좋았어. 말 없이 함께한 순간도 오래 기억할게.|I enjoyed being beside you more than arriving quickly. I'll remember our quiet moments, too.|比起快点到达，我更喜欢陪在你身旁的时间。那些安静相伴的瞬间，我也会记很久。
안녕, 나는 이 자전거에 사는 포포야. 오늘도 같이 달릴 친구를 기다리고 있었어.|Hey, I'm Popo! I've been saving you a spot. Ready for a ride, and maybe a little snack?|你好，我是住在这辆自行车里的波波。今天也一直在等一起骑行的朋友。
따뜻한 빵 냄새를 상상했더니 기분이 좋아졌어. 너랑 같이 달려서 그런가?|Imagining warm bread made me happy. Or maybe it's because I'm riding with you?|想象着热面包的香气，心情就变好了。也许是因为和你一起骑行吧？
좋아, 지금은 조용히 함께할게. 빵 이야기는 나중에 해도 되니까!|Okay, let's enjoy a quiet moment. We can talk about bread later!|好，现在就安静地陪着你。面包的故事，之后再聊也可以！
오늘 우리 같이 보낸 시간이 제일 맛있는 기억이 될 것 같아.|Our time together today might be my most delicious memory.|今天和你共度的时光，大概会成为最美味的回忆。
함께라서 배부른 마음|A heart full of togetherness|因为相伴，心里满满的
오늘 가장 맛있는 기억은 너랑 같이 달린 시간이야. 다음번에도 내 옆자리를 비워 둘게!|My tastiest memory today is riding with you. I'll save a spot by my side for next time!|今天最美味的回忆，就是和你一起骑行的时间。下次也会为你留着身旁的位置！
모리|Mori|莫里
루루|Lulu|露露
포포|Popo|波波
`.trim().split(`
`).filter((i) => i.trim()).map((i) => i.split("|")), vo = { ko: ["모리", "루루", "포포"], en: ["Mori", "Lulu", "Popo"], zh: ["莫里", "露露", "波波"] }, Hr = (i, e) => vo[e][vo.ko.indexOf(i)] || i, Wr = [["안녕, 나는 (모리|루루|포포)야\\.", (i) => `Hi, I'm ${i}.`, (i) => `你好，我是${i}。`], ["(모리|루루|포포)와 함께 달리는 중", (i) => `Riding with ${i}`, (i) => `正在和${i}一起骑行`], ["(모리|루루|포포)와 출발하기", (i) => `Ride with ${i}`, (i) => `和${i}一起出发`], ["(모리|루루|포포) 만나기", (i) => `Meet ${i}`, (i) => `遇见${i}`], ["(모리|루루|포포)의 초대 듣기", (i) => `Hear ${i}'s invitation`, (i) => `听听${i}的邀约`], ["(모리|루루|포포) 전용 QR 코드", (i) => `${i}'s QR code`, (i) => `${i}专属二维码`], ["(모리|루루|포포)에게 바로 연결되는 QR", (i) => `Your QR to meet ${i}`, (i) => `扫码直接遇见${i}`], ["(모리|루루|포포) 깨우기", (i) => `Wake ${i}`, (i) => `唤醒${i}`], ["(모리|루루|포포)가,", (i) => `${i},`, (i) => `${i}，`], ["(모리|루루|포포)의 등장 애니메이션", (i) => `${i}'s entrance animation`, (i) => `${i}的登场动画`], ["(모리|루루|포포)의 QR을 찾았어요!", (i) => `Found ${i}'s QR!`, (i) => `找到${i}的二维码啦！`], ["곁에 있는 (모리|루루|포포)", (i) => `${i} by your side`, (i) => `陪在身旁的${i}`], ["(모리|루루|포포)의 목소리", (i) => `${i}'s voice`, (i) => `${i}的声音`], ["상황을 골라 (모리|루루|포포)의 반응을 들어보세요\\.", (i) => `Choose a scenario to hear ${i}'s response.`, (i) => `选择情景，听听${i}的反应。`], ["(모리|루루|포포)의 라이딩 일기", (i) => `${i}'s ride diary`, (i) => `${i}的骑行日记`], ["(모리|루루|포포)의 기분 카드", (i) => `${i}'s mood card`, (i) => `${i}的心情卡`], ["(모리|루루|포포)가 오늘의 여정을 한 장의 일기로 남겼어요\\. 당신의 한마디도 더해볼까요\\?", (i) => `${i} made a diary of today's journey. Would you like to add a note?`, (i) => `${i}把今天的旅程写成了日记。也加上你的一句话吧？`]].map(([i, e, t]) => [new RegExp(i, "g"), e, t]), wo = Object.fromEntries(Gr.map(([i, e, t]) => [i, { ko: i, en: e, zh: t }])), Br = (i) => i.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), Vr = new RegExp(Object.keys(wo).sort((i, e) => e.length - i.length).map(Br).join("|"), "g"), bo = "velo-soul-ui-language-models14", st = "en";
  function S() {
    return st;
  }
  function Yr() {
    return { ko: "ko-KR", en: "en-US", zh: "zh-CN" }[st];
  }
  function Fe(i, e = st) {
    let t = String(i ?? "");
    if (e === "ko" || !["en", "zh"].includes(e)) return t;
    for (let [a, n, s] of Wr) t = t.replace(a, (o, r) => (e === "en" ? n : s)(Hr(r, e)));
    return t = t.replace(/사진 (\d+)장/g, (a, n) => e === "en" ? `Photos ${n}` : `照片 ${n} 张`).replace(/GPS 오차가 커서 기다리는 중이에요 \(±(\d+)m\)\./g, (a, n) => e === "en" ? `Waiting for better GPS accuracy (±${n}m).` : `GPS 误差较大，等待更准确信号（±${n} 米）。`).replace(/실제 GPS 기록 중 · 정확도 ±(\d+)m/g, (a, n) => e === "en" ? `Live GPS tracking · Accuracy ±${n}m` : `实际 GPS 记录中 · 精度 ±${n} 米`).replace(/소울과 함께 담은 장면 (\d+)/g, (a, n) => e === "en" ? `Scene with your Soul ${n}` : `和灵魂一起记录的画面 ${n}`).replace(/함께 담은 순간 (\d+)/g, (a, n) => e === "en" ? `Shared moment ${n}` : `一起记录的瞬间 ${n}`).replace(/(\d+)월 (\d+)일/g, (a, n, s) => e === "en" ? new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", timeZone: "UTC" }).format(Date.UTC(2026, +n - 1, +s)) : `${n}月${s}日`), t.replace(Vr, (a) => wo[a][e]);
  }
  function ko(i = document) {
    try {
      let h = localStorage.getItem(bo);
      ["en", "ko", "zh"].includes(h) && (st = h);
    } catch {
    }
    let e = /* @__PURE__ */ new WeakMap(), t = /* @__PURE__ */ new WeakMap(), a = (h) => h?.closest("script,style,[data-no-translate],.post-note");
    function n(h) {
      if (a(h.parentElement) || h.parentElement?.closest("textarea,input,select")) return;
      let d = h.nodeValue, u = e.get(h);
      (!u || d !== u.output) && (u = { source: d });
      let f = Fe(u.source);
      u.output = f, e.set(h, u), d !== f && (h.nodeValue = f);
    }
    function s(h) {
      if (!a(h)) {
        for (let d of ["aria-label", "placeholder", "alt", "title"]) {
          if (!h.hasAttribute(d)) continue;
          let u = t.get(h);
          u || (u = {}, t.set(h, u));
          let f = h.getAttribute(d), m = u[d];
          (!m || f !== m.output) && (m = { source: f }), m.output = Fe(m.source), u[d] = m, f !== m.output && h.setAttribute(d, m.output);
        }
        h.matches("textarea") && h.hasAttribute("placeholder");
      }
    }
    function o(h) {
      if (h.nodeType === 3) {
        n(h);
        return;
      }
      if (!(h.nodeType !== 1 && h.nodeType !== 9) && !(h.nodeType === 1 && (h.matches("script,style,[data-no-translate],.post-note") || (s(h), h.matches("textarea,input,select"))))) for (let d of h.childNodes) o(d);
    }
    let r = new MutationObserver((h) => {
      r.disconnect();
      for (let d of h) d.type === "childList" ? d.addedNodes.forEach(o) : d.type === "characterData" ? n(d.target) : s(d.target);
      l();
    });
    function l() {
      r.observe(i.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["aria-label", "placeholder", "alt", "title"] });
    }
    function c() {
      r.disconnect(), i.documentElement.lang = Yr(), i.querySelector("#languageSelect").value = st, o(i.documentElement), l();
    }
    return i.querySelector("#languageSelect").addEventListener("change", (h) => {
      let d = h.target.value;
      if (["en", "ko", "zh"].includes(d)) {
        st = d;
        try {
          localStorage.setItem(bo, st);
        } catch {
        }
        c();
      }
    }), c(), { refresh: c };
  }
  var Kr = { ko: { mic: "마이크로 말하기", listening: "듣고 있어요…", noMic: "이 브라우저에서는 음성 인식을 지원하지 않아요. 글로 입력해주세요.", micError: "음성 인식을 시작하지 못했어요. 마이크 권한과 연결을 확인해주세요.", heard: "인식한 문장을 확인하고 보내기를 눌러주세요.", note: "입력: 영어·한국어·중국어. 중국어는 영어로 답하고 읽어줘요. 음성은 서버를 거쳐 Qwen으로 전송되며 녹음 파일은 저장하지 않아요." }, en: { mic: "Speak with microphone", listening: "Listening…", noMic: "Speech recognition is unavailable in this browser. You can type instead.", micError: "Could not recognize speech. Check microphone permission and connection.", heard: "Review your words, then press Send.", note: "English, Korean and Chinese input. Chinese receives English replies and speech. Audio goes through our server to Qwen; recordings are not saved." }, zh: { mic: "用麦克风说话", listening: "正在听你说…", noMic: "此浏览器不支持语音识别，可以改用打字。", micError: "语音识别未成功，请检查麦克风权限和网络。", heard: "请确认识别出的文字，再点击发送。", note: "支持英语、韩语、中文输入；中文暂用英语回复和播报。语音经本站发送给千问识别，不保存录音文件。" } }, ot = { ko: { title: "소울과 이야기하기", subtitle: "오늘의 작은 이야기를 들려줘요.", placeholder: "소울에게 하고 싶은 말…", send: "보내기 ↑", stop: "멈추기", clear: "새 대화", close: "닫기", listen: "답변 듣기 ♪", ready: "이야기할 준비가 됐어요", checking: "연결을 확인하고 있어요…", pending: "소울이 답을 생각하고 있어요…", privacy: "보내면 대화 내용이 서버를 거쳐 Alibaba Cloud Qwen으로 전달돼요. 사진·카메라·GPS는 보내지 않아요. 대화는 이 탭을 닫으면 사라져요.", pause: "잠깐 멈췄을 때 이야기해요.", not_configured: "아직 AI 연결을 준비하고 있어요. 관리자에게 API 설정을 요청해주세요.", provider_auth: "AI 연결 설정을 확인해야 해요. 관리자에게 알려주세요.", provider_quota: "AI 사용 한도에 도달했어요. 잠시 후 다시 시도해주세요.", rate_limited: "이번 체험의 대화 한도에 도달했어요. 잠시 후 다시 만나요.", timeout: "답변이 늦어지고 있어요. 메시지를 다시 보낼 수 있어요.", cancelled: "답변 요청을 멈췄어요.", failed: "연결하지 못했어요. 메시지는 남겨두었으니 다시 보내주세요.", long: "한 번에 1,000자까지 이야기할 수 있어요.", truncated: "답변이 길어 일부만 표시됐어요. 이어서 이야기해 달라고 해보세요.", unavailable: "이 기기에 맞는 읽기 음성이 없어 글로만 볼 수 있어요.", speaking: "기기의 목소리로 읽는 중", welcome: "난 여기 있어. 오늘은 어떤 이야기를 나눌까?", starter: ["안녕! 넌 어떤 친구야?", "오늘은 조금 지쳤어.", "지금 나랑 어떤 이야기를 하고 싶어?"] }, en: { title: "Talk with your Soul", subtitle: "A little conversation, just us.", placeholder: "Tell your Soul something…", send: "Send ↑", stop: "Stop", clear: "New chat", close: "Close", listen: "Read reply ♪", ready: "Ready to talk", checking: "Checking connection…", pending: "Your Soul is thinking…", privacy: "Sending shares this conversation with Alibaba Cloud Qwen through our server. Photos, camera and GPS stay out of the chat. This conversation disappears when you close the tab.", pause: "Chat when you have stopped somewhere safe.", not_configured: "AI chat is being set up. Ask the owner to configure the API.", provider_auth: "The AI connection needs attention from the site owner.", provider_quota: "The AI quota is unavailable. Please try again later.", rate_limited: "The demo chat limit has been reached. Please try again later.", timeout: "The reply took too long. You can send your message again.", cancelled: "Reply request stopped.", failed: "Could not connect. Your message is still here to resend.", long: "Please keep each message within 1,000 characters.", truncated: "This reply reached its length limit. Ask your Soul to continue.", unavailable: "A matching device voice is unavailable. You can read the reply here.", speaking: "Reading with your device voice", welcome: "I'm right here. What shall we talk about?", starter: ["Hi! What kind of friend are you?", "I feel a little tired today.", "What would you like to talk about?"] }, zh: { title: "和灵魂聊一聊", subtitle: "今天的小故事，想听你说。", placeholder: "想对你的灵魂说些什么…", send: "发送 ↑", stop: "停止", clear: "新对话", close: "关闭", listen: "朗读回复 ♪", ready: "已经准备好聊天", checking: "正在检查连接…", pending: "灵魂正在想怎么回答你…", privacy: "发送后，对话文字会通过本站服务器传给阿里云千问。不会发送照片、相机画面或 GPS。关闭此标签页后，对话会消失。", pause: "停在安全的地方后再打字聊天。", not_configured: "AI 对话还未完成配置，请联系项目管理员设置 API。", provider_auth: "AI 连接配置需要检查，请联系项目管理员。", provider_quota: "AI 服务的额度暂不可用，请稍后再试。", rate_limited: "已达到演示版的对话次数限制，请稍后再试。", timeout: "回复等待超时，你可以重新发送这条消息。", cancelled: "已停止请求回复。", failed: "暂时无法连接。输入内容已保留，可以重新发送。", long: "每条消息最多 1,000 字。", truncated: "回复已达到长度限制，可以让灵魂接着说。", unavailable: "这台设备没有对应语言的朗读声音，可以先看文字回复。", speaking: "正在使用设备声音朗读", welcome: "我就在这里。今天想和我聊些什么？", starter: ["你好！你是个什么样的朋友？", "今天有点累了。", "现在你想和我聊些什么？"] } };
  ot.ko.provider_not_activated = "Alibaba Cloud Model Studio 서비스가 아직 활성화되지 않았어요. 관리자 계정에서 해당 지역 서비스를 활성화해주세요.";
  ot.en.provider_not_activated = "Model Studio is not activated for this account and region. The site owner needs to activate it in Alibaba Cloud.";
  ot.zh.provider_not_activated = "该账号对应地域的 Model Studio 服务尚未开通，请管理员到阿里云控制台完成开通。";
  var Jr = { ko: { lumi: "모리", mori: "루루", bori: "포포" }, en: { lumi: "Mori", mori: "Lulu", bori: "Popo" }, zh: { lumi: "莫里", mori: "露露", bori: "波波" } }, yn = { ko: { auto: "답변 자동으로 듣기", share: "연결된 GPS·카메라 함께 사용", privacy: "대화는 Qwen으로 전송돼요. 함께 사용을 켜면 최근 위치의 등록 장소·거리·속도와 AI 관찰 중인 현재 화면 1장도 전달돼요. 날씨 요약도 함께 사용해요. 날씨 조회에는 약 2km 격자 위치를 서버와 Open-Meteo에 보내고, 정확한 GPS 좌표는 기기에 남아요. 라이딩 중 나눈 대화 일부는 기기의 일기에 저장되며, 일기를 삭제하면 함께 삭제돼요." }, en: { auto: "Read replies automatically", share: "Use connected GPS and camera", privacy: "Messages go to Qwen. With context enabled, a recent catalog place, distance and speed plus one current frame from AI observation may be included. Weather summaries are included. Weather lookup shares an approximate 2 km grid with our server and Open-Meteo; exact GPS coordinates stay on this device. Selected exchanges during a ride are saved locally in its diary; deleting the diary removes those excerpts." }, zh: { auto: "自动朗读回复", share: "结合已开启的 GPS 和相机", privacy: "对话会发送给千问。勾选结合传感器后，会附带最近定位匹配的目录地点、距离、速度，以及 AI 观察开启时的一张当前画面。也会附带天气摘要。天气查询会将约 2 公里网格位置发给本站与 Open-Meteo，精确 GPS 坐标留在本机。骑行中的部分对话会保存在本机日记中，删除日记时一并删除。" } };
  for (let i of ["ko", "en", "zh"]) ot[i].privacy = yn[i].privacy;
  function So({ audioSession: i, onOpen: e = () => {
  }, onTurn: t = () => {
  }, getInputLanguage: a = S, onInputLanguage: n = () => {
  }, getContext: s = () => ({}), speakReply: o, stopSpeaking: r, canSpeak: l = () => true, prepareSpeech: c = () => {
  }, introduced: h = /* @__PURE__ */ new Set(), getOpening: d = () => null, onVoiceStart: u = () => {
  }, onVoiceIdle: f = () => {
  }, onClose: m = () => {
  } } = {}) {
    let g = new Tt({ audioSession: i }), b = true, F = true, w = { lumi: [], mori: [], bori: [] }, C = document.createElement("dialog");
    C.className = "soul-chat", C.dataset.noTranslate = "", C.setAttribute("aria-labelledby", "chatTitle"), document.body.append(C);
    let R = "ko", z = "ko", re = null, q = "lumi", I = "ko", x = ot.ko, O = false, N = null, _ = 0, X = null, U = "", A = (v) => C.querySelector(v), Be = new at({ audioSession: i, onLevel: (v) => {
      let T = A("#chatMicLevel");
      T && (T.value = v);
    } }), Ta = ua({ input: Be }), Me, be = null;
    function ft() {
      r?.(), g.stop();
    }
    function Pa() {
      if (Y.stop(), clearTimeout(Me), re) {
        let v = re;
        re = null, v.abort();
      }
      Be.release();
    }
    function $e() {
      Pa(), _++, N?.abort(), N = null, ft();
    }
    function gt(v, T) {
      let L = document.createElement("div");
      L.className = "chat-message " + v;
      let le = document.createElement("span");
      le.className = "chat-speaker", le.textContent = v === "user" ? { ko: "나", en: "You", zh: "我" }[I] : Jr[I][q];
      let Ee = document.createElement("p");
      return Ee.textContent = T, L.append(le, Ee), L;
    }
    function De() {
      let v = A("#chatLog");
      v.replaceChildren();
      let T = w[q];
      if (!T.length) v.append(gt("assistant", x.welcome));
      else for (let L of T) v.append(gt(L.role, L.content));
      v.scrollTop = v.scrollHeight;
    }
    function we(v, T = false) {
      let L = A("#chatStatus");
      L && (L.textContent = v, L.classList.toggle("error", T));
    }
    function Ve(v) {
      A("#chatMic").disabled = v, A("#chatSend").disabled = v || !O, A("#chatStop").hidden = !v, A("#chatInput").disabled = v, A("#chatClear").disabled = v, A("#chatListen").disabled = v || !U, C.querySelectorAll("[data-starter]").forEach((T) => T.disabled = v);
    }
    function Zo() {
      let v = B[q];
      C.style.setProperty("--accent", v.color), C.style.setProperty("--tint", v.tint), C.innerHTML = `<header class="chat-head"><div class="avatar soul-chat-avatar">${Mt(q)}</div><div><span class="eyebrow">${v.en.toUpperCase()} · VOICE COMPANION</span><h2 id="chatTitle">${x.title}</h2></div><button class="icon-btn" id="chatClose" aria-label="${x.close}">×</button></header><div class="chat-intro"><p>${x.subtitle}</p><span class="small">${x.pause}</span></div>${At(I)}<details class="chat-settings"><summary>${{ ko: "대화 설정", en: "Conversation settings", zh: "对话设置" }[I]}</summary><div class="chat-options"><label><input type="checkbox" id="chatAutoRead" ${b ? "checked" : ""}>${yn[I].auto}</label><label><input type="checkbox" id="chatShareContext" ${F ? "checked" : ""}>${yn[I].share}</label><span id="chatSensors" class="small"></span></div></details><div id="chatLog" class="chat-log" role="log" aria-live="polite" aria-relevant="additions"></div><div class="chat-starters">${x.starter.map((L, le) => `<button type="button" data-starter="${le}">${L}</button>`).join("")}</div><form id="chatForm"><div class="chat-voice"><select id="chatInputLanguage" aria-label="Speech input language"><option value="auto">Auto · 자동 · 自动</option><option value="en">English</option><option value="ko">한국어</option><option value="zh">中文 → English</option></select><button class="secondary" type="button" id="chatMic">${$[I].start}</button></div><p class="continuous-hint">${{ ko: "한 번 켜면 계속 대화해요. 말하고 잠시 쉬어주세요.", en: "Start once. Speak, pause, and keep the conversation going.", zh: "开启一次，持续交流。说完稍作停顿，我会回答并继续听。" }[I]}</p><meter id="chatMicLevel" min="0" max="1" value="0" aria-label="Microphone level"></meter><details class="chat-typing"><summary>${{ ko: "글로 입력", en: "Type a message", zh: "用文字输入" }[I]}</summary><label for="chatInput" class="sr-only">${x.placeholder}</label><textarea id="chatInput" maxlength="1000" rows="2" placeholder="${x.placeholder}"></textarea><div class="chat-submit"><button type="button" class="text-button" id="chatClear">${x.clear}</button><button type="button" class="secondary" id="chatStop" hidden>${x.stop}</button><button type="submit" class="primary accent" id="chatSend" disabled>${x.send}</button></div></details></form><p class="chat-status" id="chatStatus" role="status"></p><button id="chatAudioRetry" class="audio-retry" type="button" hidden>${{ ko: "소리 켜고 다시 듣기", en: "Enable sound & replay", zh: "开启声音并重播" }[I]}</button><div class="chat-bottom">${Hi(I)}<button type="button" class="text-button" id="chatListen" disabled>${x.listen}</button><details><summary>${{ ko: "개인정보 안내", en: "Privacy", zh: "数据使用说明" }[I]}</summary><p>${x.privacy}</p><p>${Kr[I].note}</p></details></div>`, A("#chatClose").onclick = () => C.close(), A("#chatForm").onsubmit = (L) => {
        L.preventDefault(), Dn();
      }, A("#chatStop").onclick = () => {
        $e(), De(), Ve(false), we(x.cancelled);
      }, A("#chatClear").onclick = () => {
        $e(), w[q] = [], U = "", De(), Ve(false), we(O ? x.ready : x.not_configured, !O);
      }, A("#chatListen").onclick = vi, A("#chatAudioRetry").onclick = vi, A("#chatMic").onclick = Fn, A("#chatInputLanguage").value = R, A("#chatInputLanguage").onchange = (L) => {
        zn(L.target.value), n(R);
      }, C.querySelectorAll("[data-starter]").forEach((L) => L.onclick = () => {
        A("#chatInput").value = x.starter[Number(L.dataset.starter)], A("#chatInput").focus();
      }), A("#chatInput").onkeydown = (L) => {
        L.key === "Enter" && !L.shiftKey && !L.isComposing && (L.preventDefault(), A("#chatSend").disabled || Dn());
      }, A("#chatAutoRead").onchange = (L) => {
        b = L.target.checked, b ? vi() : (Y.stop(), ft());
      }, A("#chatShareContext").onchange = (L) => {
        F = L.target.checked;
      };
      let T = s(false);
      A("#chatSensors").textContent = `GPS ${T.context?.location ? "●" : "○"} · CAMERA ${T.cameraConnected ? "●" : "○"}`, De(), we(x.checking);
    }
    async function Xo(v) {
      if (!Object.hasOwn(B, v)) return;
      $e(), q = v, I = S(), R = a(), x = ot[I] || ot.ko, O = false, U = w[q].filter((Ee) => Ee.role === "assistant").at(-1)?.content || "", e(), Zo(), C.open || C.showModal();
      let T = _;
      N = new AbortController();
      let L = N, le = setTimeout(() => L.abort(), 8e3);
      try {
        let Ee = await Q("/api/chat/status", { signal: N.signal, cache: "no-store" });
        if (!Ee.ok) throw new Error();
        let bi = await Ee.json();
        if (T !== _ || !C.open) return;
        O = bi.configured === true, Ve(false), we(O ? x.ready : x.not_configured, !O);
      } catch {
        T === _ && C.open && (Ve(false), we(x.failed, true));
      } finally {
        clearTimeout(le), T === _ && (N = null);
      }
    }
    async function Dn() {
      let v = A("#chatInput"), T = v.value.trim();
      if (!T || !O || N) return;
      if (T.length > 1e3) {
        we(x.long, true);
        return;
      }
      ft(), Pa(), c(), o || g.prepare(), z = Mi(T, R);
      let L = ++_, le = q, Ee = x;
      N = new AbortController();
      let bi = N, tr = setTimeout(() => bi.abort(), 35e3);
      Ve(true), we(x.pending), A("#chatLog").append(gt("user", T)), A("#chatLog").scrollTop = A("#chatLog").scrollHeight;
      try {
        let _t = F ? s(Li(T)) : {}, Nt = await Q(_t.image ? "/api/chat/scene" : "/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, signal: N.signal, body: JSON.stringify({ soul: q, language: z, context: _t.context, image: _t.image, messages: [...w[q].slice(-10), { role: "user", content: T }] }) }), Ye = await Nt.json();
        if (L !== _ || !C.open) return;
        if (!Nt.ok) throw new Error(Ye.error || "failed");
        if (typeof Ye.reply != "string" || Ye.soul !== le) throw new Error("failed");
        w[q].push({ role: "user", content: T }, { role: "assistant", content: Ye.reply }), w[q] = w[q].slice(-40), t({ soul: q, user: T, reply: Ye.reply }), U = Ye.reply, v.value = "", De(), we(Ye.truncated ? x.truncated : x.ready), b && l() && vi();
      } catch (_t) {
        if (L !== _ || !C.open) return;
        De();
        let Nt = bi.signal.aborted ? "timeout" : _t.message;
        we(Object.hasOwn(Ee, Nt) ? Ee[Nt] : x.failed, true);
      } finally {
        clearTimeout(tr), L === _ && C.open && (N = null, Ve(false), v.focus());
      }
    }
    let Y = new wt({ Recognition: Ta, onTurn: t, introduced: h, getOpening: d, onOpening: (v) => {
      U = v, A("#chatLog").append(gt("assistant", v)), A("#chatListen").disabled = false;
    }, releaseInput: () => Be.release(), getContext: (v) => F ? s(v) : {}, stopSpeech: ft, speak: (v, T, L, le) => {
      o ? o(v, T, L, le) : g.speak(v, { language: T, soul: L, onState: le });
    }, onState: (v) => {
      if (v === "listening" && setTimeout(f, 350), _e(C, v === "speaking" ? "talking" : ["thinking", "transcribing", "synthesizing"].includes(v) ? "thinking" : ["listening", "hearing", "quiet"].includes(v) ? "listening" : "rest"), Y.active || (be?.release().catch(() => {
      }), be = null), !C.open) return;
      let T = $[I], L = A("#chatMic");
      L && (L.textContent = Y.active ? T.stop : T.start, L.setAttribute("aria-pressed", String(Y.active))), C.dataset.voiceState = v, we(T[v] || T.failed);
      let le = A("#chatAudioRetry");
      le && (le.hidden = !Y.audioIssue);
    }, onTranscript: (v) => {
      De(), A("#chatLog").append(gt("user", v)), A("#chatLog").scrollTop = A("#chatLog").scrollHeight;
    }, onReply: (v) => {
      U = v, De(), A("#chatListen").disabled = false;
    } });
    Y.histories = w;
    function Fn() {
      if (Y.active) {
        Y.stop();
        return;
      }
      O && ($e(), e(), c(), o || g.prepare(), b = true, A("#chatAutoRead").checked = true, Y.start(q, R), u(), navigator.wakeLock?.request("screen").then((v) => {
        Y.active && !document.hidden ? (be = v, v.addEventListener("release", () => {
          be === v && (be = null);
        })) : v.release().catch(() => {
        });
      }).catch(() => {
      }));
    }
    function vi() {
      if (c(), o || g.prepare(), Y.active) {
        Y.announce(U, Qt(zt(U, z)));
        return;
      }
      if (ft(), !U) return;
      e();
      let v = Qt(zt(U, z)), T = (L) => {
        C.open && we(L === "playing" ? x.speaking : ["blocked", "unavailable"].includes(L) ? x.unavailable : x.ready);
      };
      o ? o(U, v, q, T) : g.speak(U, { language: v, soul: q, onState: T });
    }
    C.addEventListener("close", () => {
      $e(), m();
    }), C.addEventListener("cancel", () => {
      $e(), m();
    }), document.addEventListener("visibilitychange", () => {
      document.hidden && C.open && ($e(), De(), Ve(false), we(x.cancelled));
    });
    function zn(v) {
      let T = Y.active;
      Pa(), ft(), R = v;
      let L = A("#chatInputLanguage");
      L && (L.value = v), T && Fn();
    }
    function Un() {
      return C.open && F && b && !Y.audioIssue && Y.active && ["listening", "quiet"].includes(Y.state) && Date.now() - Y.stateSince > 250;
    }
    function er(v, T) {
      if (!Un()) return false;
      let L = Y.announce(v, T);
      return L && (U = v, A("#chatLog").append(gt("assistant", v)), A("#chatListen").disabled = false), L;
    }
    return { forget(v) {
      Object.hasOwn(w, v) && (q === v && ($e(), U = "", C.open && C.close()), w[v] = [], h.delete(v));
    }, voiceActive: () => Y.active, open: Xo, setInputLanguage: zn, canAnnounceWeather: Un, announceWeather: er, isOpen() {
      return C.open;
    }, close() {
      $e(), C.open && C.close();
    } };
  }
  var Zr = { lumi: { locale: "en-US", label: "EN · 미국식 영어 · 가볍고 호기심 있게" }, mori: { locale: "en-GB", label: "EN · 영국식 영어 · 느긋하고 부드럽게" }, bori: { locale: "en-US", label: "EN · 미국식 영어 · 따뜻하고 신나게" } }, xo = ["hello", "start", "during", "pause", "end"];
  function Co(i, e, t, a) {
    if (!Object.hasOwn(Zr, e)) return null;
    if (t === "hello" && ["ko", "en"].includes(i)) return Kt(Ze[e][i], e, i);
    if (i === "ko") return xo.includes(t) ? `audio/${e}-${t}.mp3` : null;
    if (i !== "en") return null;
    let n = Di[e].find((o) => o.line === a), s = xo.includes(t) ? t : n && (n.audio || n.id);
    return s ? `audio/en/${e}-${s}.wav?v=20261014-complete` : null;
  }
  var va = class {
    constructor({ audio: e, onState: t = () => {
    }, timeout: a = 15e3 }) {
      this.audio = e, this.onState = t, this.timeout = a, this.serial = 0, this.timer = null;
    }
    stop() {
      this.serial++, clearTimeout(this.timer), this.timer = null, this.audio.onplaying = this.audio.onended = this.audio.onerror = null, (this.audio.getAttribute?.("src") || this.audio.src) && (this.audio.pause(), this.audio.removeAttribute("src"), this.audio.load());
    }
    play(e) {
      this.stop();
      let t = this.serial, a = this.audio, n = (o) => {
        t === this.serial && this.onState(o);
      }, s = (o) => {
        t === this.serial && (this.stop(), this.onState(o));
      };
      a.src = e, a.muted = false, a.volume = 1, liveSetMediaTempo(a), a.onplaying = () => {
        t === this.serial && (clearTimeout(this.timer), n("playing"));
      }, a.onended = () => {
        t === this.serial && (clearTimeout(this.timer), n("ended"));
      }, a.onerror = () => s("error"), this.timer = setTimeout(() => s("timeout"), this.timeout), n("loading");
      try {
        Promise.resolve(a.play()).catch((o) => s(o.name === "NotAllowedError" ? "blocked" : "error"));
      } catch (o) {
        s(o.name === "NotAllowedError" ? "blocked" : "error");
      }
    }
  };
// These bindings reconnect the published UI to the maintained production services.
let liveNearby;
let initialNearbyFix=null;
const toggleRideGPS=It;
It=function(){
 initialNearbyFix=null;
 toggleRideGPS();
 if(de===null||pe!=='waiting')return;
 const watch=li;
 const current=()=>de!==null&&li===watch&&!document.hidden&&['waiting','weak'].includes(pe);
 // A previously granted network fix may arrive before the high-accuracy watch.
 // It supplies nearby ideas only. The watch still owns the route, speed and map.
 const grant=H()?Cs.checkPermissions().then(p=>p.location==='granted'||p.coarseLocation==='granted'):
  navigator.permissions?.query({name:'geolocation'}).then(p=>p.state==='granted');
 Promise.resolve(grant).then(allowed=>{
  if(!allowed||!current())return;
  Je()?.getCurrentPosition(position=>{
   if(!current())return;
   const point=Gs(position);
   if(point){initialNearbyFix={watch,point};liveNearby?.tick();}
  },()=>{},{enableHighAccuracy:false,maximumAge:15000,timeout:6000});
 }).catch(()=>{});
};
let backgroundGPSRide=null;
const pauseRideInBackground=Wo,resumeRideInForeground=Bo;
Wo=function(){
 if(de!==null&&['welcome','camera','ride'].includes(D))backgroundGPSRide=y?.id||P;
 pauseRideInBackground();
};
Bo=function(){
 if(document.hidden)return;
 const resumeGPS=backgroundGPSRide!==null&&backgroundGPSRide===(y?.id||P)&&['welcome','camera','ride'].includes(D);
 backgroundGPSRide=null;
 resumeRideInForeground();
 if(resumeGPS&&de===null&&pe==='paused'&&!cameraPaused)It();
 liveNearby?.tick();
};
nt=liveVisionCopy;
let observationOffRide=null,quietSceneRide=null,backgroundCameraRide=null;
let currentCameraError;
let researchRecording;
function recordRideInput(text){
 liveNearby?.riderTurn(text);
 if(!y)return;
 if(liveRideIntent(text)==='quiet')quietSceneRide=y.id;
 else if(/^(?:(?:you can|let['’]s) (?:speak|talk|chat) again|可以(?:再)?(?:说话|聊天)了|다시\s*(?:말해도 돼|얘기하자))[.!?。！？\s]*$/iu.test(text.trim()))quietSceneRide=null;
}
function canDescribeRideScene(){
 return !!y&&['camera','ride'].includes(D)&&ee==='live'&&Z&&!cameraPaused&&quietSceneRide!==y.id&&
  !document.hidden&&!V.isOpen()&&!p('rideSettings')?.open&&!Pe&&!document.body.classList.contains('voice-playing')&&
  (!M?.active||!me.openingPending()&&!M.isBusy()&&['listening','quiet'].includes(M.state)&&Date.now()-M.stateSince>2000);
}
const rideHistories={lumi:[],mori:[],bori:[]};
const ridePlaybackByMessage=new WeakMap();
const referenceRideContext=qn;
qn=function(...args){const value=referenceRideContext(...args);Object.assign(value.context,liveNearby?.context());return value;};
const referenceRiderTurn=Po;
Po=function(turn){liveNearby?.recordConversation(turn);return referenceRiderTurn(turn);};
const referenceCatalogInvitation=yl;
yl=function(place){if(!liveNearby?.enabled&&p('placeStatus'))return referenceCatalogInvitation(place);};
window.addEventListener('velo:ready',()=>{
 liveNearby=new LiveNearby({
  getPoint:()=>de!==null&&['waiting','connected','weak'].includes(pe)?
   (usableAreaFix(oe)?oe:initialNearbyFix?.watch===li?initialNearbyFix.point:null):null,
  getRoutePoint:()=>de!==null&&pe==='connected'?oe:null,getSoul:()=>P,getLanguage:S,getVoiceLanguage:()=>liveOutputLanguage(W,P),
  getSession:()=>['welcome','camera','ride'].includes(D)?P:null,ensureGPS:()=>{if(de===null)It();},getGPSState:()=>pe,isPaused:()=>cameraPaused||!Z,
  autoStart:true,showEntry:false,isActive:()=>['welcome','camera','ride'].includes(D),
  canSpeak:()=>Z&&!cameraPaused&&!document.hidden&&!V.isOpen()&&(!M?.active||!me.openingPending())&&!Pe&&!document.body.classList.contains('voice-playing')&&(!M?.active||['listening','quiet'].includes(M.state)&&Date.now()-M.stateSince>2000),
  canSpeakManual:()=>Z&&!cameraPaused&&!document.hidden&&!V.isOpen()&&!Pe&&!document.body.classList.contains('voice-playing')&&(!M?.active||!M.isBusy()),
  prepareSpeech:()=>ue.prepare(),speak:(line,language,onState)=>ze(line,language,P,onState),
  stopUnheard:line=>{if(G?.line===line)Ce();}
 });
 document.addEventListener('velo:screen',()=>{
  // The screen renderer releases its previous GPS watch. Keep the encounter's
  // spoken places and destination. A canceled loading clip can be retried.
  liveNearby.cancelUnheardOffer();
  if(liveNearby.isActive()&&pe==='off'){
   liveNearby.gpsRequested=false;
   liveNearby.enabled=false;
  }
  liveNearby.tick();
 });
 window.addEventListener('pagehide',()=>liveNearby.destroy(),{once:true});
},{once:true});
// The imported source retains its layout, rendering, navigation and interactions.
// Camera and microphone must use the same pending Android permission queue.
Ft=liveDeviceMedia;
Qt=liveOutputLanguage;ds=livePlaceFallback;on=liveBikeMemoryLine;
la=liveWeatherLine;mn=liveWeatherGreeting;
const referenceRideDiary=kt;
const referenceDiaryUpdate=bn;
bn=function(record){referenceDiaryUpdate(record);if(D==='diary')void researchRecording?.refreshDiary();};
kt=(record,language)=>record.sample?referenceRideDiary(record,language):liveRideDiary(record,language);
Q=liveFetch;hs=liveDiary;cs=liveDiaryCopy;Re=liveDiaryLabels;So=options=>liveSoulChat({...options,histories:rideHistories,playbackByMessage:ridePlaybackByMessage,onRiderInput:recordRideInput,getUILanguage:S,prefetchSpeech:(text,language,soul,playback)=>ue.preloadContinuation(text,{language,soul,...playback}),primeReplies:(id,lang)=>ue.primeRideReplies(id,lang),canPrepareFirstSpeech:()=>!M?.active&&Z&&ue.canPrepareFirstSpeech()});
Tt=LiveSpeech;at=LiveMicrophone;ua=options=>liveRecognition({...options,standby:true});Et=LiveAudioSession;xi=LiveMemory;
Ga=rideVoiceControlsMarkup;
fs=paintRideVoiceControls;
const referenceVoiceState=kl;
function openRideTextChat(){
 p('rideSettings')?.close();
 V.open(P);
 const input=document.querySelector('.soul-chat[open] #chatInput');
 const composer=input?.closest('details');
 if(composer)composer.open=true;
 input?.focus();
}
const referenceCameraControlMarkup=cameraControlMarkup;
cameraControlMarkup=function(kind){
 const markup=referenceCameraControlMarkup(kind);
 if(kind!=='mic')return markup;
 const description={en:'Hold to type a message, or press Shift+F10.',ko:'길게 누르거나 Shift+F10을 눌러 메시지를 입력하세요.',zh:'长按或按 Shift+F10 输入文字消息。'}[S()];
 return markup.replace(' data-action=',` aria-description="${description}" aria-keyshortcuts="Shift+F10" data-action=`);
};
function bindRideMicTextChat(doc,win,open){
 const mic=event=>event.target.closest?.('[data-action="companion-mic"]');
 let press=null,suppressClick=null;
 const cancel=()=>{
   if(press)win.clearTimeout(press.timer);
   press=null;
 };
 const show=button=>{
   if(suppressClick===button)return;
   suppressClick=button;
   cancel();
   open();
 };
 doc.addEventListener('pointerdown',event=>{
   cancel();
   suppressClick=null;
   const button=mic(event);
   if(!button||event.button!==0||!event.isPrimary)return;
   press={id:event.pointerId,x:event.clientX,y:event.clientY,timer:win.setTimeout(()=>{
     if(button.isConnected)show(button);
     else cancel();
   },550)};
 },true);
 doc.addEventListener('pointermove',event=>{
   if(press?.id===event.pointerId&&Math.hypot(event.clientX-press.x,event.clientY-press.y)>10)cancel();
 },true);
 for(const type of ['pointerup','pointercancel']){
   doc.addEventListener(type,event=>{if(press?.id===event.pointerId)cancel();},true);
 }
 win.addEventListener('blur',cancel);
 doc.addEventListener('visibilitychange',()=>{if(doc.hidden)cancel();});
 doc.addEventListener('velo:screen',cancel);
 doc.addEventListener('contextmenu',event=>{
   const button=mic(event);
   if(!button)return;
   event.preventDefault();
   if(press||event.button===2)show(button);
 },true);
 doc.addEventListener('keydown',event=>{
   const button=mic(event);
   if(!button||!(event.key==='ContextMenu'||event.key==='F10'&&event.shiftKey))return;
   event.preventDefault();
   if(!event.repeat){cancel();open();}
 },true);
 // Touch browsers can retarget the release to the newly opened dialog. Consume
 // its compatibility events so it cannot blur the composer or press a dialog button.
 for(const type of ['mousedown','click']){
   doc.addEventListener(type,event=>{
     if(!suppressClick||event.detail===0)return;
     event.preventDefault();
     event.stopImmediatePropagation();
     if(type==='click')suppressClick=null;
   },true);
 }
}
bindRideMicTextChat(document,window,openRideTextChat);
kl=function(state){
 referenceVoiceState(state);
 if(D==='camera'&&y&&!document.hidden&&!cameraPaused&&!M?.active&&['denied','unsupported'].includes(state))playLiveIntroduction();
 const status=p('cameraControlStatus');
 if(status&&!cameraPaused&&rideTextFallbackStates.has(state)){
   status.textContent=rideVoiceStatus(S(),state)+' ';
   const button=document.createElement('button');
   button.type='button';button.dataset.action='ride-text-chat';
   button.textContent=rideTextChatLabel[S()];status.append(button);
 }
};
const rideTextFallbackStates=new Set(['denied','unsupported','failed','network','audio_retry','start_timeout','audio_capture','not_configured','provider_auth','daily_limit','provider_quota','rate_limited','service_busy','provider_unavailable']);
wt=class extends LiveConversation {
 constructor(options={}){
  super({...options,
   onTurn:turn=>{
    const answer=rideHistories[turn.soul].at(-1);
    V.showRideTurn(turn,liveReplyLanguage(turn.user,this.language,turn.soul),ridePlaybackByMessage.get(answer));
    options.onTurn?.(turn);
   },
   onTranscript:(text,final)=>{if(final)recordRideInput(text);options.onTranscript?.(text,final);},
   primeReplies:(id,lang)=>ue.primeRideReplies(id,lang),canPrepareFirstSpeech:()=>Z&&ue.canPrepareFirstSpeech(),
   prefetchSpeech:(text,language,soul,playback)=>ue.preloadContinuation(text,{language,soul,...playback}),
   stopSpeech:()=>{ue.cancelPrefetches();options.stopSpeech?.();}
  });
  this.histories=rideHistories;
  this.playbackByMessage=ridePlaybackByMessage;
 }
};
Ds=liveIntroduction;Kt=liveIntroClip;
Mi=(text,language='auto')=>liveReplyLanguage(text,language,P);
en=liveParseQR;$i=liveBrowserLinks;
mt=query=>{
 const suffix=query?'?'+companionQuery(query):'';
 const framed=window.frameElement?.id==='veloRideFrame';
 history.replaceState(null,'',(framed?'/index.html':'/')+suffix);
 if(framed)window.parent.history.replaceState(null,'','/'+suffix);
};
Vo=function(){
 const query=new URLSearchParams(location.search),soul=currentSoulQR(query);
 if(query.has('bike')&&!soul){showCompanions();he(({en:'This QR code has expired. Please scan a new code.',ko:'만료된 QR 코드예요. 새 코드를 스캔해 주세요.',zh:'这个二维码已作废，请扫描新码。'})[S()]);return;}
 if(query.get('diary'))openDiary(query.get('diary'),true);
 else if(query.get('view')==='journeys')gi();
 else if(query.get('view')==='scan')_o();
 else if(soul){Eo(soul);query.get('view')==='camera'?qo():di(soul);}
 else showCompanions();
};
Uo=async function(record,language){
 if(lt.has(record.id))return;
 const controller=new AbortController();lt.set(record.id,controller);record.diaryGeneration='writing';bn(record);
 const timeout=setTimeout(()=>controller.abort('timeout'),65000);
 try{
  if(!await Sn.save(record)){record.diaryGeneration='failed';bn(record);return;}
  const generated=await liveDiary(record,language,{signal:controller.signal});
  if(controller.signal.aborted)return;
  record.generatedDiary=generated;record.diaryTranslations={};record.diaryGeneration='ready';
 }catch{if(controller.signal.aborted&&controller.signal.reason!=='timeout')return;record.diaryGeneration='failed';}
 finally{clearTimeout(timeout);if(lt.get(record.id)===controller)lt.delete(record.id);}
 record.diary=kt(record,language);await Sn.save(record);bn(record);ji();
};
originalDiaryLanguage=record=>record.generatedDiary?.language||record.diary?.language||S();
let liveTranslationController=null;
translateDiary=async function(language){
 if(!openedDiary||!Object.hasOwn(journalCopy,language)||lt.has(openedDiary.id))return;
 liveTranslationController?.abort();const record=openedDiary;
 const controller=new AbortController();liveTranslationController=controller;
 const timeout=setTimeout(()=>controller.abort('timeout'),65000);
 const menu=document.querySelector('.diary-translation');
 const buttons=[...menu.querySelectorAll('[data-diary-language]')];
 buttons.forEach(button=>button.disabled=true);
 try{
  let diary;
  if(record.sample||usesBriefDiary(record)||language===originalDiaryLanguage(record))diary=kt(record,language);
  else if(record.diaryTranslations?.[language]&&!fragmentAfterword(record.diaryTranslations[language]))diary=record.diaryTranslations[language];
  else{
   const original=record.generatedDiary?.baseDiary||record.generatedDiary||kt(record,originalDiaryLanguage(record));
   diary=original.language===language?original:await liveDiary(record,language,{sourceDiary:{title:original.title.slice(0,80),body:original.body},signal:controller.signal});
   if(controller.signal.aborted||openedDiary!==record||D!=='diary')return;
   (record.diaryTranslations??={})[language]=diary;await Sn.save(record);
  }
  if(controller.signal.aborted||openedDiary!==record||D!=='diary')return;
  const text=p('diaryText');text.lang=language;text.innerHTML=diaryParagraphs(diary.body);
  const title=document.querySelector('.diary-entry h1');title.textContent=diary.title.startsWith(B[record.soul].en+' · ')?diary.title:B[record.soul].en+' · '+diary.title;
  buttons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.diaryLanguage===language)));
 }catch{if(!controller.signal.aborted||controller.signal.reason==='timeout')he(({en:'Could not translate. Please try again.',ko:'번역하지 못했어요. 다시 시도해 주세요.',zh:'翻译未完成，请重试。'})[S()]);}
 finally{clearTimeout(timeout);buttons.forEach(button=>button.disabled=false);if(liveTranslationController===controller)liveTranslationController=null;}
};
const referenceSurface=pt;
pt=function(...args){liveTranslationController?.abort();return referenceSurface(...args);};
const referenceTheme=Eo;
const speechLanguages=createSpeechLanguagePreferences();
yi=()=>speechLanguages.input(S());
function playLiveIntroduction(sampleSelectedVoice=false){
 const soul=P;
 if(!sampleSelectedVoice&&mi.has(soul))return;
 const intro=Ln(soul,yi());
 In(intro.text,intro.language,soul,state=>{
  if(state==='playing')mi.add(soul);
 });
 if(G)G.key='hello';
}
function syncSpeechLanguage(){
 const language=yi(),voice=speechLanguages.voice(S(),P);
 const changed=W!==voice||M?.active&&M.language!==language;
 W=voice;
 const select=p('voiceSelect');
 select.value=language;
 const choices=[...(p('rideSettings')?.querySelectorAll('[name=ride-language]')||[])];
 const index=choices.findIndex(option=>option.value===select.value);
 if(index>=0){
  choices[index].checked=true;
  choices[index].closest('.language-options').style.setProperty('--choice-index',index);
 }
 if(changed){
  We();
  ue.cancelPrefetches();
  if(!M?.active)Ce();
  if(ae?.active)ae.start(P,W);
 }
 if(M?.active)M.setLanguage(language);
 if(V?.isOpen())V.setInputLanguage(language);
}
jn=function(language){
 speechLanguages.select(language);
 syncSpeechLanguage();
 La();
};
Eo=function(soul){W=speechLanguages.voice(S(),soul);referenceTheme(soul);};
const referenceStop=Ce;
Ce=function(){liveIdlePurr?.activity();referenceStop();};
let liveIdlePurr;
window.addEventListener('velo:ready',()=>{
 researchRecording=installResearchRecording({getRide:()=>y,getLanguage:S,getAudioSession:()=>He,notify:he});
 const settings=p('appSettingsDialog');
 const forestGuide=document.createElement('a');
 forestGuide.href='/landmark-sources.html#seoul-forest';
 forestGuide.target='_blank';
 forestGuide.rel='noopener';
 forestGuide.dataset.noTranslate='';
 const guideLabels={en:'Seoul Forest riding spots',ko:'서울숲 라이딩 장소',zh:'首尔林骑行地点'};
 const labelGuide=()=>{forestGuide.textContent=guideLabels[S()]||guideLabels.en;};
 labelGuide();
 p('languageSelect').addEventListener('change',labelGuide);
 settings.querySelector('.settings-actions').before(forestGuide);
 const voiceLabel=p('voiceSelectLabel');
 const localChoice=p('localEnglishChoice');
 const localLabels={
  en:'Transcribe English on this device. Automatic on Wi-Fi or Ethernet with 8 GB or more reported memory. The first download is up to 58 MB.',
  ko:'이 기기에서도 영어 음성을 받아써요. 기기 메모리가 8GB 이상으로 확인되고 Wi-Fi 또는 유선망에 연결되면 자동으로 켜져요. 첫 다운로드는 최대 58MB예요.',
  zh:'在本机预识别英语。检测到设备内存至少 8 GB 且连接 Wi-Fi 或有线网络时自动开启，首次下载最多约 58 MB。'
 };
 const toggleLanguages=()=>{
   const expanded=settings.toggleAttribute('data-all-voice-languages');
   voiceLabel.setAttribute('aria-expanded',String(expanded));
   p('localEnglishLabel').textContent=localLabels[S()]||localLabels.en;
 };
 voiceLabel.addEventListener('click',toggleLanguages);
 voiceLabel.addEventListener('keydown',event=>{
   if(event.key==='Enter'||event.key===' '){event.preventDefault();toggleLanguages();}
 });
 let inputTapped=false,localChanged=false;
 localChoice.addEventListener('change',()=>{localChanged=true;});
 localChoice.checked=localEnglishEnabled();
 // The published form dispatches change only if its hidden select changes value.
 // A rider who taps the current default and saves has chosen it explicitly too.
 settings.addEventListener('click',event=>{
   if(localChanged&&event.target.closest('[data-save-settings]'))setLocalEnglishEnabled(localChoice.checked);
   if(event.target.matches('[name="voiceSelectChoice"]'))inputTapped=true;
   if(inputTapped&&event.target.closest('[data-save-settings]')){
     const selected=settings.querySelector('[name="voiceSelectChoice"]:checked')?.value;
     if(selected===p('voiceSelect').value)speechLanguages.select(selected);
     inputTapped=false;
   }
 },true);
 settings.addEventListener('close',()=>{
   localChoice.checked=localEnglishEnabled();
   inputTapped=false;localChanged=false;settings.removeAttribute('data-all-voice-languages');
   voiceLabel.setAttribute('aria-expanded','false');
 });
 liveIdlePurr=new LivePurr({session:He,canPlay:()=>P==='mori'&&Z&&!document.hidden&&!!M?.active&&['listening','quiet'].includes(M.state)&&!V.isOpen()&&!document.body.classList.contains('voice-playing')});
 const timer=setInterval(()=>liveIdlePurr.tick(),250);
 window.addEventListener('pagehide',()=>{clearInterval(timer);liveIdlePurr.stop();},{once:true});
},{once:true});

  var Ao = { en: { more: "Ride settings", finish: "Finish ride", start: "Start ride", language: "Conversation language", close: "Close", capture: "Take a photo" }, ko: { more: "라이딩 설정", finish: "여정 마치기", start: "라이딩 시작", language: "대화 언어", close: "닫기", capture: "사진 찍기" }, zh: { more: "骑行设置", finish: "结束骑行", start: "开始骑行", language: "对话语言", close: "关闭", capture: "抓拍照片" } }, Xr = { ko: { settings: "카메라 설정", title: "곁에서 듣고 있어요", flow: "말하면 답하고, 다시 들어요", sound: "소리 켜기", heard: "내가 한 말", live: "음성 동행" }, en: { settings: "Camera settings", title: "Right here with you", flow: "Speak. Hear your reply. Keep going.", sound: "Enable sound", heard: "You said", live: "VOICE COMPANION" }, zh: { settings: "相机设置", title: "一直在你身边", flow: "你说，我回答，然后继续听", sound: "开启声音", heard: "你刚才说", live: "语音陪伴" } }, W = "en";
  try {
    ["en", "ko"].includes(localStorage.getItem("velo-soul-voice-language")) && (W = localStorage.getItem("velo-soul-voice-language"));
  } catch {
  }
  var p = (i) => document.getElementById(i), ka = p("app"), ri = p("soulAudio"), ba = document.querySelector("[data-install-banner]");
  if (ba) {
    let i = false;
    try {
      i = sessionStorage.getItem("velo-soul-install-dismissed") === "1";
    } catch {
    }
    ba.hidden = i || H() || globalThis.navigator?.standalone === true || globalThis.matchMedia?.("(display-mode: standalone)").matches === true, ba.querySelector("[data-dismiss-install]")?.addEventListener("click", () => {
      ba.hidden = true;
      try {
        sessionStorage.setItem("velo-soul-install-dismissed", "1");
      } catch {
      }
      document.querySelector(".app-home-link")?.focus({ preventScroll: true });
    });
  }
  var ie = (i) => String(i ?? "").replace(/[&<>"']/g, (e) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[e]), M = null, ct = false, Pt = null, oe = null, rt = null, je = "", pe = "off", Ma = "lumi", ht = [], ye = false, Qe = null, P = "lumi", D = "home", ve = null, ee = "off", ci = null, Mo, el, tl = 0, y = null, j = null, de = null, li = 0, Z = true, G = null, xe = new Ui({ onChange: (i) => Xt(document, i, S()) }), il = setInterval(() => xe.tick(), 250), Cn = new sa(), ce = new oa(Cn), pi = new xt({ getLanguage: S }), Ue = new Xi({ getLanguage: S, getPoints: () => y?.route?.length ? y.route : oe && oe.accuracy <= 60 ? [oe] : [], isCameraLive: () => ee === "live" });
  const rideLanguages = [["auto", "Auto"], ["en", "English"], ["ko", "한국어"], ["zh", "中文"]];
  let cameraPaused = false;
  let resumeCameraListening = false;
  const cameraControlIcons = {
    pause: '<path d="M9 6v12M15 6v12"/>',
    play: '<path d="m9 5 10 7-10 7Z"/>',
    mic: '<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M8 22h8"/>',
    micOff: '<path d="m3 3 18 18M9 9v3a3 3 0 0 0 5 2M9 5a3 3 0 0 1 6 1v4M5 10v2a7 7 0 0 0 12 5M19 10v2M12 19v3M8 22h8"/>'
  };
  const cameraControlCopy = {
    en: { pause: "Pause companion", play: "Resume companion", mic: "Turn microphone on", micOff: "Turn microphone off", paused: "Companion paused", listening: "Microphone on", off: "Microphone off", unavailable: "Voice conversation is unavailable. An online voice service must be connected.", denied: "Microphone access was denied. Allow it in your browser settings to try again." },
    ko: { pause: "친구 잠시 멈추기", play: "친구 다시 시작", mic: "마이크 켜기", micOff: "마이크 끄기", paused: "잠시 쉬고 있어요", listening: "마이크 켜짐", off: "마이크 꺼짐", unavailable: "음성 대화를 사용하려면 온라인 음성 서비스를 연결해주세요.", denied: "마이크 권한이 없어요. 브라우저 설정에서 허용한 후 다시 시도해주세요." },
    zh: { pause: "暂停伙伴", play: "继续伙伴", mic: "开启麦克风", micOff: "关闭麦克风", paused: "伙伴已暂停", listening: "麦克风已开启", off: "麦克风已关闭", unavailable: "语音对话暂不可用，需要连接在线语音服务。", denied: "麦克风权限被拒绝，请在浏览器设置中允许后重试。" }
  };
  function cameraControlMarkup(kind) {
    const copy = cameraControlCopy[S()];
    const active = kind === "pause" ? !cameraPaused : !!M?.active;
    const icon = kind === "pause" ? active ? "pause" : "play" : active ? "mic" : "micOff";
    const label = kind === "pause" ? active ? copy.pause : copy.play : active ? copy.micOff : copy.mic;
    return `<button type="button" class="camera-control camera-control-${kind}" data-action="companion-${kind}" aria-label="${label}" title="${label}" aria-pressed="${active}" data-no-translate><svg viewBox="0 0 24 24" aria-hidden="true">${cameraControlIcons[icon]}</svg></button>`;
  }
  function syncCameraControls() {
    for (const kind of ["pause", "mic"]) {
      const button = document.querySelector(`[data-action="companion-${kind}"]`);
      if (!button) continue;
      const template = document.createElement("template");
      template.innerHTML = cameraControlMarkup(kind);
      const updated = template.content.firstElementChild;
      for (const attribute of ["aria-label", "title", "aria-pressed"]) button.setAttribute(attribute, updated.getAttribute(attribute));
      button.innerHTML = updated.innerHTML;
    }
    const scene = document.querySelector(".camera-fullscreen");
    if (scene) scene.dataset.companionPaused = String(cameraPaused);
    const status = p("cameraControlStatus");
    if (!status) return;
    status.toggleAttribute("data-mic-ready", !cameraPaused && M?.active && ["listening", "hearing", "quiet", "thinking", "transcribing", "synthesizing", "speaking"].includes(M.state));
    const copy = cameraControlCopy[S()];
    if (cameraPaused) status.textContent = copy.paused;
    else if (["denied", "audio_capture"].includes(M?.state)) status.textContent = copy.denied;
    else if (M?.state && !["off", "starting", "listening", "hearing", "quiet", "thinking", "transcribing", "synthesizing", "speaking"].includes(M.state)) status.textContent = "";
    else status.textContent = M?.active ? M.state === "starting" ? { en: "Connecting microphone…", ko: "마이크 연결 중…", zh: "正在连接麦克风…" }[S()] : copy.listening : "";
  }
  function toggleCameraPause() {
    cameraPaused = !cameraPaused;
    Z = !cameraPaused;
    if (cameraPaused) {
      resumeCameraListening = !!M?.active;
      ct = false;
      M?.stop();
      ae?.stop();
      We();
      Ce();
    } else if (resumeCameraListening) {
      resumeCameraListening = false;
      qt();
    } else if (G) {
      if (G.dynamicLanguage) ze(G.line, G.dynamicLanguage);
      else Ca(G.line, G.key, G.id || P);
    }
    if (!cameraPaused) { quietSceneRide = null; On(true); }
    syncCameraControls();
  }
  async function toggleCameraMicrophone() {
    if (M?.active) {
      M.stop();
      syncCameraControls();
      return;
    }
    cameraPaused = false;
    resumeCameraListening = false;
    Z = true;
    qt();
    quietSceneRide = null;
    On(true);
    syncCameraControls();
  }
  var al = (i) => `${Math.floor(i / 60).toString().padStart(2, "0")}:${Math.floor(i % 60).toString().padStart(2, "0")}`, nl = '<span class="wave" aria-hidden="true"><span></span><span></span><span></span><span></span></span>';
  function he(i) {
    p("toast").textContent = i, p("toast").classList.add("show"), clearTimeout(Mo), Mo = setTimeout(() => p("toast").classList.remove("show"), 4200);
  }
  function Eo(i) {
    P = i;
    let e = B[i];
    document.documentElement.style.setProperty("--accent", e.color), document.documentElement.style.setProperty("--tint", e.tint), document.title = `${e.name} · VELO SOUL`, La(i), Ge.select(i), ut.select(i);
  }
  function hi(i) {
    (D === "home" ? [p("invite-" + Ma)] : document.querySelectorAll(".voice-status")).forEach((t) => {
      t && (t.textContent = i);
    });
  }
  var xa = new va({ audio: ri, onState: (i) => {
    He.setPlayback(xa, ["loading", "playing"].includes(i)), i === "playing" ? ue.followMedia(ri, ri.currentSrc || ri.src, Ma) : ["ended", "blocked", "timeout", "error"].includes(i) && ue.stop(), _e(document, i === "playing" ? "talking" : i === "loading" ? "thinking" : "rest"), document.body.classList.toggle("voice-playing", i === "playing"), hi({ loading: "목소리를 준비하고 있어요…", playing: W === "zh" ? "正在播放中文语音" : W === "ko" ? "한국어 목소리 재생 중" : "English voice playing", ended: "다시 듣기로 목소리를 들을 수 있어요.", blocked: "소리를 켜려면 듣기 버튼을 눌러주세요.", timeout: "불러오기가 지연돼요. 다시 듣기를 눌러주세요.", error: "소리를 재생하지 못했어요. 다시 듣기를 눌러주세요." }[i]);
  } }), He = new Et(), To = new Qi({ session: He }), ue = new Tt({ audioSession: He, onMouth: (i) => po(document, i) });
  function La(i = P) {
    let e = Ln(i, yi());
    e && ue.preload(e.text, { soul: i, language: e.language, source: Kt(e.text, i, e.language) });
  }
  function Ce() {
    He.setPlayback(xa, false), _e(document, "rest"), ue.stop(), xa.stop(), tl++, clearTimeout(el), document.body.classList.remove("voice-playing");
  }
  function Ca(i, e, t = P) {
    if (M?.stop(), Ce(), Ma = t, G = { line: i, key: e, id: t }, showCameraReply(p("cameraCaption"), Fe(i, W)), !Z) {
      hi("목소리를 쉬고 있어요.");
      return;
    }
    let a = Co(W, t, e, i);
    if (a && He.playbackMode !== "media" && (ue.prepare(), To.routeMedia(ri))) {
      xa.play(a);
      return;
    }
    ue.prepare(), ue.speak(Fe(i, W), { language: W, soul: t, source: a, onState: (n) => {
      _e(document, n === "playing" ? "talking" : n === "loading" ? "thinking" : "rest"), document.body.classList.toggle("voice-playing", n === "playing"), hi(n === "playing" ? "한국어 목소리 재생 중" : n === "ended" ? "다시 듣기로 목소리를 들을 수 있어요." : "목소리를 준비하고 있어요…");
    } });
  }
  Ws({ devices: To, getLanguage: S });
  var mi = /* @__PURE__ */ new Set(), dt = new xi(), Mn;
  function Ln(i, e) {
    return dt.greeting(i, e, W) || Ds(i, e, W);
  }
  function Po(i) {
    es(y, i), dt.remember(i), Mn?.render();
  }
  var V = So({ onTurn: Po, audioSession: He, introduced: mi, getOpening: Ln, onVoiceIdle: () => An(), onVoiceStart: () => {
    de === null && It();
  }, onClose: () => {
    ["ride", "camera"].includes(D) || Rt();
  }, getInputLanguage: yi, onInputLanguage: jn, onOpen: () => {
    M?.stop(), Ce(), We(), $t?.pause(), globalThis.queueMicrotask(fi);
  }, getContext: qn, speakReply: ze, stopSpeaking: Ce, canSpeak: () => Z, prepareSpeech: () => {
    Z = true, La(), ue.prepare();
  } }), $t = null, Pe = null, Sa = 0, ae = null, me = new ca({ getSoul: () => P, getLanguage: () => W, onChange: () => fi(), canSpeak: () => Z && !document.hidden && !Pe && !document.body.classList.contains("voice-playing") && (V.isOpen() ? V.canAnnounceWeather() : M?.active && !M.audioIssue && ["listening", "quiet"].includes(M.state) && Date.now() - M.stateSince > (me.openingPending() ? 250 : 2e3)), speak: (i, e, t) => {
    let a = V.isOpen() ? V.announceWeather(i, e) : M?.announce(i, e);
    return a && D === "ride" && y && ((y.weatherEvents ?? (y.weatherEvents = [])).push({ kind: t.kind, at: Date.now() }), p("rideQuote") && (p("rideQuote").dataset.noTranslate = "", p("rideQuote").textContent = i, p("quoteTitle").textContent = "WEATHER · Open-Meteo")), !!a;
  }, refreshPosition: () => new Promise((i) => {
    if (!Je() || document.hidden || de === null) {
      i(null);
      return;
    }
    Je().getCurrentPosition((e) => i({ lat: e.coords.latitude, lon: e.coords.longitude, accuracy: e.coords.accuracy, time: e.timestamp }), () => i(null), { enableHighAccuracy: false, maximumAge: 3e4, timeout: 8e3 });
  }) }), Ge = new aa({ getLanguage: S, getVoice: () => W, canSpeak: () => mi.has(P) && Z && !document.hidden && !me.openingPending() && !Pe && !document.body.classList.contains("voice-playing") && (V.isOpen() ? V.canAnnounceWeather() : M?.active && !M.audioIssue && ["listening", "quiet"].includes(M.state) && Date.now() - M.stateSince > 2e3), speak: (i, e) => V.isOpen() ? V.announceWeather(i, e) : M?.announce(i, e) });
  function An() {
    me.flush(), Ge.flush();
  }
  var ut = new na({ getLanguage: S }), sl = setInterval(() => {
    (M?.active || V.voiceActive()) && An();
  }, 2500);
  document.addEventListener("click", (i) => {
    i.target.closest("[data-memory-share]") && Ge.share();
    let e = i.target.closest("[data-memory-forget]");
    e && Ge.forget(e.dataset.memoryForget);
  });
  function fi() {
    go(document, me.snapshot, me.state, S(), me.autoSpeak);
    let i = me.preview();
    i?.notice.greeting && Z && (M?.active || V.voiceActive()) && ue.preload(i.line, { language: W, soul: P });
  }
  document.addEventListener("change", (i) => {
    i.target.matches("[data-weather-auto]") && (me.autoSpeak = i.target.checked, fi());
  });
  function We() {
    Sa++, Pe?.abort(), Pe = null;
  }
  function En() {
    ae?.stop(), ae = null, clearTimeout(ci), ci = null, ve?.stop(), ve = null, ee = "off";
  }
  function Rt() {
    xe.pause(), pe = "off", ue.cancelPrefetches(), me.stop(), oe = null, rt = null, y && (y.latestPoint = null), We(), $t?.pause(), li++, de !== null && Je()?.clearWatch(de), de = null;
  }
  function $o() {
    ct = false, Ue.destroy(), pi.destroy(), M?.stop(), Nn(), ye = false, document.body.classList.remove("camera-open"), p("rideCameraModal")?.remove(), V.close(), We(), Ce(), En(), Rt();
  }
  function pt(i, e, keepSettings = false) {
    keepSettings || p("appSettingsDialog")?.close(), ce.reset(), (i === "journal" || i === "home") && (Qe = null, ht = []), $o(), G = null, D = i, xe.setRideMode(i === "ride"), document.body.dataset.screen = i, ka.innerHTML = e, ji(), Xt(document, xe.snapshot(), S()), Ge.render(), ut.render(), pi.attach([...ka.querySelectorAll("[data-korea-map]")].find((t) => !t.closest(".scene-map-layer")), y?.route || []), document.querySelectorAll("[data-nav]").forEach((t) => t.setAttribute("aria-current", t.dataset.nav === i ? "page" : "false")), window.scrollTo(0, 0), keepSettings || ka.focus({ preventScroll: true }), document.dispatchEvent(new Event("velo:screen"));
  }
  function mt(i) {
    history.replaceState(null, "", i ? "/?" + i : "/");
  }
  const companionProfileCopy = {
    en: {
      region: "Riding companions",
      likes: "Likes",
      story: "A little story",
      lumi: ["New routes, colourful details, and leaf shadows", "On an unfamiliar turn, Mori spots a leaf shadow racing beside the wheel. That small discovery is enough to make the whole ride an adventure."],
      mori: ["Scenic routes, cool breezes, and naps", "One afternoon, Lulu takes the long way home along the river. A quiet stop under a tree becomes the best part of the ride."],
      bori: ["Fresh bread, tucked-away cafés, and snack breaks", "Popo catches the smell of warm bread on a side street. The café at the end of the lane becomes a favourite stop on the next ride."]
    },
    ko: {
      region: "라이딩 친구",
      likes: "좋아하는 것",
      story: "작은 이야기",
      lumi: ["새로운 길, 알록달록한 풍경, 나뭇잎 그림자", "낯선 모퉁이를 돌던 모리는 바퀴 옆을 따라가는 나뭇잎 그림자를 발견했어요. 그 작은 발견 덕분에 평범한 라이딩이 모험이 되었어요."],
      mori: ["풍경 좋은 길, 시원한 바람, 낮잠", "어느 오후 루루는 강변을 따라 집으로 천천히 돌아갔어요. 나무 아래서 잠시 쉰 순간이 그날 라이딩에서 가장 좋았어요."],
      bori: ["갓 구운 빵, 골목 카페, 간식 시간", "골목에서 따뜻한 빵 냄새를 맡은 포포는 길 끝의 작은 카페를 발견했어요. 그곳은 다음 라이딩에서도 들르고 싶은 장소가 되었어요."]
    },
    zh: {
      region: "骑行伙伴",
      likes: "喜欢的事",
      story: "小故事",
      lumi: ["探索新路线、发现鲜艳的颜色、追着树叶的影子", "转过陌生的街角时，莫里发现树叶的影子正和车轮并排跑。这点小发现，就让平常的骑行变成了一场冒险。"],
      mori: ["慢慢看风景、吹凉风、在树荫下打盹", "有个下午，露露沿着河边绕远路回家。骑得不快，在树下停一会儿，成了那趟骑行最舒服的时刻。"],
      bori: ["刚出炉的面包、巷子里的咖啡馆、骑行途中的加餐", "波波在小巷里闻到热面包的香味，循着味道找到一家小店。后来每次骑到附近，都想再去看看今天烤了什么。"]
    }
  };
  const homeCompanions = ["lumi", "mori", "bori"];
  let homeCompanion = homeCompanions[0];
  function selectHomeCompanion(soul) {
    if (!homeCompanions.includes(soul)) return;
    homeCompanion = soul;
    for (const button of document.querySelectorAll("[data-companion-profile]")) {
      button.setAttribute("aria-pressed", String(button.dataset.companionProfile === soul));
    }
    for (const card of document.querySelectorAll("[data-companion-card]")) {
      card.hidden = card.dataset.companionCard !== soul;
    }
    ji();
  }
  function showCompanions(keepSettings = false) {
    const language = S();
    const copy = companionProfileCopy[language];
    const tabs = homeCompanions.map((soul) => '<button type="button" lang="en" data-companion-profile="' + soul + '" aria-controls="profile-' + soul + '" aria-pressed="' + (soul === homeCompanion) + '">' + ne[soul].en + "</button>").join("");
    const cards = homeCompanions.map((soul) => {
      const character = ne[soul];
      const name = language === "ko" ? character.name : language === "zh" ? character.zh : character.en;
      const [likes, story] = copy[soul];
      return '<article id="profile-' + soul + '" class="companion-profile" data-companion-card="' + soul + '"' + (soul === homeCompanion ? "" : " hidden") + '><div class="companion-profile-art">' + _a(soul, "riding") + '</div><div class="companion-profile-copy"><h2>' + ie(name) + '</h2><p class="profile-personality">' + ie(character.title[language]) + "</p><h3>" + ie(copy.likes) + "</h3><p>" + ie(likes) + "</p><h3>" + ie(copy.story) + "</h3><p>" + ie(story) + "</p></div></article>";
    }).join("");
    Qe = null;
    pt("companions", '<section class="companions-page" data-no-translate><div class="journal-modes profile-modes" role="group" aria-label="' + ie(copy.region) + '"><span class="journal-mode-track" aria-hidden="true"><span></span></span>' + tabs + "</div>" + cards + "</section>", keepSettings);
    mt("");
    document.title = "VELO SOUL · " + navigationLabels[language][0];
  }
  function Io(i) {
    return Zn({ id: i, language: S(), puppet: Mt(i, "idle"), returning: dt.welcome(i, S()) });
  }
  function Oo() {
    D === "welcome" && (Xa(), ka.innerHTML = Io(P), researchRecording?.welcome(), ji(), ut.render(), Xt(document, xe.snapshot(), S()));
  }
  function di(i) {
    dt.newEncounter(i), mi.delete(i), Eo(i), pt("welcome", Io(i)), mt("bike=" + i), xe.enter(i);
  }
  function ol(i) {
    let e = i === "scan";
    return `<div class="camera-view ${e ? "scanning" : ""}" id="cameraView"><video id="cameraVideo" autoplay playsinline muted aria-label="실시간 후면 카메라"></video><div class="camera-placeholder"><div class="camera-empty"><span class="camera-icon">${e ? "⌗" : "◎"}</span><b>${e ? "자전거의 QR을 비춰주세요" : "당신의 세상으로 초대해요"}</b><p>${e ? "카메라를 켜고 세 소울의 QR 코드 중 하나를 화면 안에 담아주세요." : "카메라를 켜면 화면 위로 소울이 나타나요."}</p></div></div><span class="camera-label" id="cameraLabel">CAMERA OFF</span>${e ? '<div class="scan-target" aria-hidden="true"></div>' : `<div class="soul-portal" aria-hidden="true"><i></i><i></i><i></i><span>✦</span><span>✧</span><span>·</span></div><div class="soul-overlay ${P}" id="soulOverlay" data-ride-direction="${i === "ride" ? "forward" : "portrait"}">${Mt(P)}</div>`}<span class="ar-hint">${e ? "VELO SOUL 전용 QR 인식" : "화면 위의 작은 동반자 · 드래그로 돌려보기"}</span></div>${e ? '<aside id="cameraRecovery" class="camera-recovery" data-no-translate hidden></aside>' : ""}`;
  }
  function qo() {
    cameraPaused = false;
    resumeCameraListening = false;
    Z = true;
    ht = [];
    Qe = null;
    const started = Date.now();
    y = {
      id: crypto.randomUUID(),
      soul: P,
      started,
      createdAt: started,
      route: [],
      photos: ht,
      placeEvents: [],
      events: [],
      conversation: [],
      note: "",
      seconds: 0,
      speed: null
    };
    pt("camera", vl(false));
    document.body.classList.add("camera-open");
    mt(`bike=${P}&view=camera`);
    wireCameraShutter(p("capturePhoto"));
    Aa();
    Se();
    qt();
    ve.start();
  }
  function wireCameraShutter(shutter) {
    const holdMs = 650;
    let press;
    const cancel = () => {
      press = void 0;
    };
    const finishPress = (startedAt) => {
      if (performance.now() - startedAt < holdMs || !y || D !== "camera") return;
      ul();
    };
    shutter.addEventListener("pointerdown", (event) => {
      if (!event.isPrimary || event.button !== 0) return;
      press = { id: event.pointerId, at: performance.now(), x: event.clientX, y: event.clientY };
      shutter.setPointerCapture(event.pointerId);
    });
    shutter.addEventListener("pointermove", (event) => {
      if (press?.id === event.pointerId && Math.hypot(event.clientX - press.x, event.clientY - press.y) > 14) cancel();
    });
    shutter.addEventListener("pointerup", (event) => {
      if (press?.id !== event.pointerId) return;
      const startedAt = press.at;
      cancel();
      if (performance.now() - startedAt >= holdMs) finishPress(startedAt);
      else if (shutter.dataset.cameraLive === "true" && shutter.closest(".camera-fullscreen").dataset.sceneMode === "camera") void hl();
    });
    shutter.addEventListener("pointercancel", cancel);
    shutter.addEventListener("lostpointercapture", cancel);
    shutter.addEventListener("contextmenu", (event) => event.preventDefault());
    shutter.addEventListener("keydown", (event) => {
      if (![" ", "Enter"].includes(event.key)) return;
      event.preventDefault();
      if (!event.repeat) press = { key: event.key, at: performance.now() };
    });
    shutter.addEventListener("keyup", (event) => {
      if (press?.key !== event.key) return;
      event.preventDefault();
      const startedAt = press.at;
      cancel();
      if (performance.now() - startedAt >= holdMs) finishPress(startedAt);
      else if (shutter.dataset.cameraLive === "true" && shutter.closest(".camera-fullscreen").dataset.sceneMode === "camera") void hl();
    });
    shutter.addEventListener("blur", cancel);
  }
  function _o() {
    pt("scan", Ha()), mt("view=scan"), Aa(true), Pn();
  }
  function Aa(i = false) {
    ve = new Jt({ video: p("cameraVideo"), onState: (e, t, a) => {
      currentCameraError=a, ys({ state: e, code: a, language: S(), selected: P, scanning: i }), ee = e, Ue.cameraStatus();
      let n = p("cameraView");
      if (!n) return;
      e !== "live" && ae?.stop(), p("visionToggle") && (p("visionToggle").disabled = e !== "live"), n.classList.toggle("live", e === "live"), p("cameraLabel").textContent = e === "live" ? "● LIVE CAMERA" : n.classList.contains("awakened") ? "CAMERA-FREE PREVIEW" : "CAMERA OFF", p("cameraStatus").textContent = t;
      let s = p("cameraStart");
      s && (s.disabled = e === "requesting", s.textContent = e === "requesting" ? "권한 요청 중…" : e === "live" ? "카메라 끄기" : "카메라 켜기"), p("wakeButton") && (p("wakeButton").textContent = "✦"), p("capturePhoto") && (p("capturePhoto").dataset.cameraLive = String(e === "live")), i && e === "live" ? No() : e === "live" && (rl(), D === "camera" && Tn(), ye = false, On(true));
    } });
  }
  function rl() {
    xe.enter(P);
    let i = p("cameraView");
    i && (i.classList.remove("awakened"), i.offsetWidth, i.classList.add("awakened"), _e(document, "greeting"));
  }
  function Tn() {
    xe.enter(P), ee === "requesting" && (ve?.stop(), ee = "off", p("cameraStart").disabled = false, p("cameraStart").textContent = "카메라 켜기");
    let i = p("cameraView");
    i.classList.remove("awakened"), i.offsetWidth, i.classList.add("awakened"), p("cameraLabel").textContent = ee === "live" ? "● LIVE CAMERA" : "CAMERA-FREE PREVIEW", !cameraPaused && !M?.active && G?.key !== "hello" && playLiveIntroduction(), p("cameraStatus").textContent = ee === "live" ? "카메라 화면 위에 소울이 나타났어요." : "카메라 없는 애니메이션 미리보기예요.";
  }
  var wa = false;
  function Pn() {
    if (window.jsQR || wa) return;
    wa = true;
    let i = document.createElement("script");
    i.src = `/vendor/jsQR.js?v=${se}`, i.onload = () => {
      wa = false;
    }, i.onerror = () => {
      wa = false, ["home", "scan"].includes(D) && he("QR 인식을 불러오지 못했어요. 스캔 버튼을 눌러 다시 시도해주세요.");
    }, document.head.append(i);
  }
  var vn = document.createElement("canvas");
  function No() {
    if (!["home", "scan"].includes(D) || ee !== "live" || !ve) return;
    let i = p("cameraVideo");
    if (i?.readyState >= 2 && i.videoWidth) {
      let e = Math.min(i.videoWidth, 640), t = Math.round(i.videoHeight * e / i.videoWidth);
      vn.width = e, vn.height = t;
      let a = vn.getContext("2d", { willReadFrequently: true });
      a.drawImage(i, 0, 0, e, t);
      let n = a.getImageData(0, 0, e, t), s = window.jsQR?.(n.data, e, t, { inversionAttempts: "dontInvert" });
      if (s) {
        let o = en(s.data, location.origin);
        if (o) {
          recordScan(o), En(), di(o);
          return;
        }
        p("cameraStatus").textContent = "VELO SOUL의 전용 QR 코드를 비춰주세요.";
      }
    }
    ci = setTimeout(No, 180);
  }
  function It() {
    if (de !== null) {
      Rt(), y && (y.speed = null), pe = "paused", je = "위치 기록을 잠시 멈췄어요.", Se();
      return;
    }
    if (!Je() || !window.isSecureContext) {
      pe = "unsupported", je = "이 환경에서는 위치를 사용할 수 없어요. HTTPS 주소를 휴대폰에서 열어주세요.", Se();
      return;
    }
    pe = "waiting", je = "위치 권한과 GPS 신호를 기다리고 있어요.", me.start();
    let i = ++li;
    try {
      let e = Je().watchPosition((t) => {
        if (i !== li) return;
        let a = Gs(t), n = t?.coords;
        if (!a) {
          pe = "weak", oe = null, rt = null, xe.pause(), $t?.pause(), y && (y.speed = null), Se();
          return;
        }
        if (oe = a, y && (y.latestPoint = a), n.accuracy > 60) {
          pe = "weak", $t?.pause(), je = "GPS 오차가 커서 기다리는 중이에요 (±" + Math.round(n.accuracy) + "m).", rt = null, xe.pause(), y && (y.speed = null), Se();
          return;
        }
        if (pe = "connected", rt = Number.isFinite(n.speed) && n.speed >= 0 && n.speed < 25 ? n.speed * 3.6 : null, je = "위치와 주변 날씨를 함께 확인하고 있어요.", xe.position(a, rt), me.position(a), y) {
          if (y.speed = rt, y.route.length < 1800 && Fs(y.route, a) && Ue.update(), !me.openingPending() && !V.isOpen() && !M?.isBusy() && !Pe && !document.body.classList.contains("voice-playing")) {
            let s = $t?.update(a);
            s && yl(s);
          }
          if (!V.isOpen() && !M?.isBusy() && !Pe && !document.body.classList.contains("voice-playing") && P === "mori" && y.speed > 22 && !y.events.includes("actual-speed")) {
            y.events.push("actual-speed");
            let s = W === "zh" ? "唔，骑得有点快啦。想慢一点就慢一点吧。" : W === "zh" ? "骑得有点快啦，我们慢一点吧。" : W === "ko" ? Di.mori[0].line : "We seem to be riding quite quickly. If you would like, we can ease our pace a little.";
            p("rideQuote") && (p("rideQuote").textContent = s), ze(s, W);
          }
        }
        Se();
      }, (t) => {
        i === li && (je = t.code === 1 ? "위치 권한이 꺼져 있어요. 브라우저 사이트 설정에서 허용한 뒤 다시 시도해주세요." : "위치 신호를 찾지 못했어요. 실외에서 다시 시도해주세요.", Rt(), pe = t.code === 1 ? "denied" : "error", y && (y.speed = null), Se());
      }, { enableHighAccuracy: true, maximumAge: 2e3, timeout: 15e3 });
      i === li ? de = e : Je().clearWatch(e);
    } catch {
      Rt(), pe = "error";
    }
    Se();
  }
  function Se() {
    je = Hs(document, { language: S(), state: pe, active: de !== null, point: oe }), Ue.update(), ["home", "welcome"].includes(D) && pi.update(oe && pe === "connected" ? [oe] : []), y && (y.gpsStatus = je), p("locationDetail") && (p("locationDetail").textContent = oe ? oe.lat.toFixed(5) + ", " + oe.lon.toFixed(5) + " · ±" + Math.round(oe.accuracy) + " m" : ""), p("cameraGPS") && (p("cameraGPS").textContent = pe === "connected" ? "GPS ● ±" + Math.round(oe.accuracy) + " m" : pe === "waiting" ? "GPS …" : "GPS ○"), fi();
  }
  function Fo(i = false) {
    if (p("rideCameraModal")) return;
    cameraPaused = false;
    resumeCameraListening = false;
    Z = true;
    M?.active || Ce(), We();
    let e = document.createElement("div");
    e.id = "rideCameraModal", e.className = "ride-camera-modal camera-fullscreen", e.dataset.sceneMode = "camera", e.setAttribute("role", "dialog"), e.setAttribute("aria-modal", "true"), e.setAttribute("aria-label", Fe("함께 기억할 순간")), e.innerHTML = Jo(true), document.body.append(e), document.body.classList.add("camera-open"), ji(), Xt(document, xe.snapshot(), S()), Aa(), Se(), i && (ye = true, qt()), ve.start();
  }
  function ui() {
    Ue.destroy(), ye = false, En(), p("rideCameraModal")?.remove(), document.body.classList.remove("camera-open"), document.querySelector('[data-action="ride-camera"]')?.focus();
  }
  function Ea(i, e, t, a) {
    return '<a href="' + ie(i) + '" download="' + ai(e, t, a + 1) + '" title="사진 다시 저장"><img src="' + ie(i) + '" alt="함께 담은 순간 ' + (a + 1) + '" loading="lazy"></a>';
  }
  function zo() {
    return H() ? { en: "Saved in this app. Tap the photo to export or share.", ko: "앱에 저장했어요. 사진을 누르면 내보내거나 공유할 수 있어요.", zh: "已保存在 App 内，点击照片可导出或分享。" }[S()] : "사진 다운로드를 요청했어요. 휴대폰의 다운로드 또는 파일 앱을 확인해주세요.";
  }
  async function cl() {
    let i = y ? y.photos : ht, e = Qe?.photos === i ? Qe : i.length ? { full: i.at(-1), filename: ai(P, y?.createdAt || Date.now(), i.length) } : null;
    if (e) try {
      await dn(e.full, e.filename, { share: true }), he(zo());
    } catch {
      he("사진 다운로드를 시작하지 못했어요. 사진을 다시 눌러주세요.");
    }
  }
  async function hl() {
    if (ee !== "live") return;
    let i = y ? y.photos : ht, e;
    try {
      e = uo(p("cameraVideo"));
    } catch {
      he("사진을 찍지 못했어요. 카메라가 준비되면 다시 눌러주세요.");
      return;
    }
    let t = Date.now(), a = ai(P, t, i.length + 1);
    i.push(e.preview), y && io(y, i.length - 1, t, oe), Qe = { full: e.full, filename: a, photos: i };
    let n = false;
    try {
      await dn(e.full, a), n = true;
    } catch {
    }
    p("photoCount") && (p("photoCount").textContent = "사진 " + i.length + "장"), p("photoStrip") && (p("photoStrip").className !== "memory-preview" && (p("photoStrip").className = "memory-preview", p("photoStrip").textContent = ""), p("photoStrip").insertAdjacentHTML("beforeend", Ea(e.preview, P, t, i.length - 1))), p("cameraThumb") && (p("cameraThumb").src = e.preview, p("cameraThumb").hidden = false), p("downloadPhoto") && (p("downloadPhoto").disabled = false), p("cameraPhotoCount") && (p("cameraPhotoCount").textContent = "사진 " + i.length + "장");
    let s = p("cameraView");
    s && (s.classList.remove("capture-flash"), s.offsetWidth, s.classList.add("capture-flash")), p("cameraStatus") && (p("cameraStatus").textContent = "사진 " + i.length + "장 · 사진을 누르면 다시 저장할 수 있어요."), he(n ? zo() : "사진 다운로드를 시작하지 못했어요. 사진을 다시 눌러주세요.");
  }
  function $n(i, e = false) {
    let t = kt(i, S()), a = Re[S()], n = B[i.soul];
    return '<article class="post" data-diary-id="' + ie(i.id) + '" style="--accent:' + n.color + ";--tint:" + n.tint + '"><div class="post-head">' + _a(i.soul) + "<div><b>" + ie(t.title) + "</b><small>" + ie(t.date) + "</small></div></div>" + (i.photos.length ? '<a class="diary-cover" href="' + ie(i.photos[0]) + '" download="' + ai(i.soul, i.createdAt, 1) + '"><img src="' + ie(i.photos[0]) + '" alt="' + { en: "A moment from our ride", ko: "우리 여정의 한순간", zh: "旅途中的一个瞬间" }[S()] + '"></a>' : '<div class="diary-cover-empty">' + _a(i.soul) + "</div>") + '<div class="post-body">' + dl(i) + '<p class="diary-body" lang="' + ie(t.language) + '" data-no-translate>' + ie(t.body) + "</p>" + (i.photos.length ? '<div class="post-photos" data-shown="' + Math.min(8, i.photos.length) + '">' + i.photos.slice(0, 8).map((s, o) => Ea(s, i.soul, i.createdAt, o)).join("") + "</div>" + (i.photos.length > 8 ? '<button class="text-button" data-more-photos="' + ie(i.id) + '">' + { en: "More photos", ko: "사진 더 보기", zh: "更多照片" }[S()] + "</button>" : "") : '<div class="empty-photos">' + a.empty + "</div>") + (i.note ? '<p class="post-note">' + ie(i.note) + "</p>" : "") + ao(i, S()) + (e ? '<div class="post-actions"><button data-diary-copy="' + ie(i.id) + '">' + a.copy + '</button><button data-export="' + ie(i.id) + '">' + a.image + '</button><button data-delete="' + ie(i.id) + '">' + a.remove + "</button></div>" : "") + "</div></article>";
  }
  var lt = /* @__PURE__ */ new Map();
  function dl(i) {
    let e = cs[S()];
    return i.diaryGeneration === "writing" && lt.has(i.id) ? '<p class="diary-generation" role="status" data-no-translate>' + e.writing + "</p>" : ["failed", "writing"].includes(i.diaryGeneration) ? '<div class="diary-generation" data-no-translate><p>' + e.failed + '</p><button class="text-button" data-diary-retry="' + ie(i.id) + '">' + e.retry + "</button></div>" : "";
  }
  function bn(i) {
    for (let e of document.querySelectorAll("[data-diary-id]")) e.dataset.diaryId === i.id && (e.outerHTML = D === "journal" ? diarySummary(i) : D === "diary" ? diaryDetail(i) : $n(i));
  }
  async function Uo(i, e) {
    i.diaryGeneration = "ready";
    i.diary = kt(i, e);
    await Sn.save(i);
    bn(i);
  }
  var kn, Sn = new Pi({ store: Cn, onState: (i, e) => {
    if (j?.id !== e || D !== "finish") return;
    let t = p("saveStatus");
    t && (t.dataset.saveState = i, t.textContent = Re[S()][i]), i === "saved" && Go();
  } });
  function Ot() {
    return clearTimeout(kn), j ? (p("rideNote") && (j.note = p("rideNote").value.slice(0, 2e3)), j.diary = kt(j, S()), Sn.save(j)) : Promise.resolve(true);
  }
  document.addEventListener("input", (i) => {
    i.target.id !== "rideNote" || !j || (j.note = i.target.value.slice(0, 2e3), p("saveStatus").textContent = Re[S()].saving, clearTimeout(kn), kn = setTimeout(() => void Ot(), 350));
  });
  document.addEventListener("change", (i) => {
    i.target.id === "rideNote" && Ot();
  });
  let finishingRide = false;
  async function ul() {
    if (finishingRide || !y && !j) return;
    finishingRide = true;
    void researchRecording?.finish();
    const controls = [...document.querySelectorAll(".camera-fullscreen button")];
    const enabledControls = controls.filter((button) => !button.disabled);
    for (const button of enabledControls) button.disabled = true;
    const closeButton = document.querySelector('[data-action="camera-exit"]');
    closeButton?.setAttribute("aria-busy", "true");
    try {
      if (y) {
        j = {
          ...y,
          seconds: Math.max(0, Math.floor((Date.now() - y.started) / 1e3)),
          diaryVersion: 2,
          diaryGeneration: "ready",
          coverType: "companion"
        };
        y = null;
      }
      ct = false;
      M?.stop();
      Nn();
      We();
      Ce();
      En();
      Rt();
      const record = j;
      record.diary = kt(record, S());
      if (!await Sn.save(record)) {
        he({ en: "Could not save your ride. Tap × to try again.", ko: "여정을 저장하지 못했어요. ×를 눌러 다시 시도해주세요.", zh: "未能保存本次骑行，请点击叉号重试。" }[S()]);
        return;
      }
      j = null;
      journalMode = "records";
      diaryListPosition = { scroll: 0, count: 0 };
      showDiary(record);
      void Uo(record, S());
      void Go();
    } finally {
      finishingRide = false;
      for (const button of enabledControls) if (button.isConnected) button.disabled = false;
      closeButton?.removeAttribute("aria-busy");
    }
  }
  async function pl(i) {
    let e = Re[S()], t = kt(i, S());
    try {
      await navigator.clipboard.writeText(t.text), he(e.copied);
    } catch {
      he({ en: "Could not copy the diary. Please try again.", ko: "일기를 복사하지 못했어요. 다시 시도해 주세요.", zh: "未能复制日记，请再试一次。" }[S()]);
    }
  }
  var Rn = (i, e) => Cn.run(i, e);
  async function Qo() {
    try {
      if (localStorage.getItem("velo-final-migrated")) return;
      let i = JSON.parse(localStorage.getItem("velo-soul-journeys-v2") || "[]");
      if (Array.isArray(i)) for (let e of i) !e || !Object.hasOwn(B, e.soul) || typeof e.id != "string" || await Rn("readwrite", (t) => t.put({ id: e.id, soul: e.soul, createdAt: Number(e.createdAt) || Date.now(), seconds: Number(e.seconds) || 0, route: [], photos: [], placeEvents: [], events: [], note: typeof e.note == "string" ? e.note.slice(0, 160) : "" }));
      localStorage.setItem("velo-final-migrated", "1");
    } catch {
    }
  }
  async function Go() {
    try {
      await Qo();
      let i = await Rn("readonly", (e) => e.count());
      document.querySelectorAll(".record-count").forEach((e) => e.textContent = i);
    } catch {
    }
  }
  async function ml() {
    if (!j) return;
    let i = p("saveButton");
    i.disabled = true, await Ot() ? (j = null, await gi()) : i.isConnected && (i.disabled = false);
  }
  let openedDiary = null;
  let journalMode = "records";
  const diaryExamples = [
    Object.freeze({ id: "lulu-example", soul: "mori", photos: [], sample: true }),
    Object.freeze({ id: "popo-example", soul: "bori", photos: [], sample: true })
  ];
  const journalCopy = {
    en: { records: "Ride records", ratings: "Ride ratings", sample: "Sample ride", translate: "Translate", original: "Original", rating: "Rating", saved: "Rating saved", failed: "Could not save your rating.", empty: "No rides to rate yet", emptyBody: "Complete a ride and it will appear here.", stars: "out of 5 stars" },
    ko: { records: "라이딩 기록", ratings: "라이딩 평가", sample: "예시 라이딩", translate: "번역", original: "원문", rating: "평점", saved: "평점을 저장했어요.", failed: "평점을 저장하지 못했어요.", empty: "평가할 라이딩이 아직 없어요", emptyBody: "라이딩을 마치면 여기에 표시돼요.", stars: "점 / 5점" },
    zh: { records: "骑行记录", ratings: "骑行评分", sample: "示例骑行", translate: "翻译", original: "原文", rating: "评分", saved: "评分已保存", failed: "未能保存评分。", empty: "暂无可评分的骑行", emptyBody: "完成一次骑行后，记录会显示在这里。", stars: "星（满分 5 星）" }
  };
  let diaryListPosition = { scroll: 0, count: 0 };
  function findDiary(id) {
    if (openedDiary?.id === id) return openedDiary;
    return ce.records.find((record) => record.id === id) ?? diaryExamples.find((record) => record.id === id);
  }
  function diaryCover(record, decorative = false) {
    const picture = record.coverType === "companion" ? null : record.photos?.[0];
    const description = { en: "A moment from our ride", ko: "우리 여정의 한순간", zh: "旅途中的一个瞬间" }[S()];
    return picture ? '<img src="' + ie(picture) + '" alt="' + ie(decorative ? "" : description) + '" loading="lazy">' : _a(record.soul);
  }
  function diarySummary(record) {
    const diary = kt(record, S());
    const label = { en: "Open diary", ko: "일기 열기", zh: "打开日记" }[S()];
    return '<article class="post diary-summary" data-diary-id="' + ie(record.id) + '"><button type="button" class="diary-card-open" aria-label="' + ie(label + ": " + diary.title) + '" data-diary-open="' + ie(record.id) + '"></button><div class="diary-summary-cover">' + diaryCover(record, true) + '</div><div class="diary-summary-head"><h2>' + ie(diary.title) + "</h2><small>" + ie(record.sample ? journalCopy[S()].sample : diary.date) + "</small></div></article>";
  }
  function diaryParagraphs(body) {
    return body.split(/\n\s*\n/).map((text) => "<p>" + ie(text.trim()) + "</p>").join("");
  }
  function diaryTranslationMenu(language) {
    const copy = journalCopy[S()];
    const options = Object.entries({ en: "English", ko: "한국어", zh: "中文" }).map(([value, label]) => '<button type="button" lang="' + value + '" data-diary-language="' + value + '" aria-pressed="' + (value === language) + '" aria-label="' + ie(value === language ? label + " · " + copy.original : label) + '">' + label + "</button>").join("");
    return '<details class="diary-translation" data-no-translate><summary><span class="translation-icon" aria-hidden="true"></span><span class="sr-only">' + ie(copy.translate) + '</span></summary><div class="diary-translation-options">' + options + "</div></details>";
  }
  function originalDiaryLanguage(record) {
    return Object.hasOwn(journalCopy, record.diary?.language) ? record.diary.language : S();
  }
  function diaryDetail(record) {
    const locale = { en: "en-GB", ko: "ko-KR", zh: "zh-CN" }[S()];
    const diary = kt(record, originalDiaryLanguage(record));
    const note = record.note?.trim();
    const storedDate = new Date(Number(record.createdAt));
    const date = Number.isFinite(storedDate.getTime()) ? storedDate : /* @__PURE__ */ new Date(0);
    const day = new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(date);
    const time = new Intl.DateTimeFormat(locale, { timeStyle: "short" }).format(date);
    const dateLine = record.sample ? '<p class="diary-entry-time">' + ie(journalCopy[S()].sample) + "</p>" : '<time class="diary-entry-time" datetime="' + date.toISOString() + '" data-no-translate><span>' + ie(day) + "</span><span>" + ie(time) + "</span></time>";
    return '<article class="post diary-entry" data-diary-id="' + ie(record.id) + '"><div class="diary-entry-cover">' + diaryCover(record) + '</div><div class="diary-entry-body"><h1>' + ie(diary.title) + '</h1><div id="diaryText" class="diary-body" lang="' + ie(diary.language) + '" data-no-translate>' + diaryParagraphs(diary.body) + "</div>" + (note ? '<p class="post-note" data-no-translate>' + ie(note) + "</p>" : "") + dateLine + "</div></article>";
  }
  function translateDiary(language) {
    if (!openedDiary || !Object.hasOwn(journalCopy, language)) return;
    const diary = kt(openedDiary, language);
    const text = p("diaryText");
    text.lang = diary.language;
    text.innerHTML = diaryParagraphs(diary.body);
    const menu = document.querySelector(".diary-translation");
    for (const button of menu.querySelectorAll("[data-diary-language]")) {
      button.setAttribute("aria-pressed", String(button.dataset.diaryLanguage === language));
    }
  }
  function showDiary(record, keepSettings = false) {
    openedDiary = record;
    pt("diary", '<section class="journal diary-detail">' + diaryDetail(record) + "</section>", keepSettings);
    p("diaryToolbarDelete").innerHTML = record.sample ? "" : diaryDeleteButton(record.id);
    p("diaryToolbarTranslation").innerHTML = diaryTranslationMenu(originalDiaryLanguage(record));
    mt("diary=" + encodeURIComponent(record.id));
  }
  const diaryDeletionCopy = {
    en: { title: "Delete diary?", body: "This removes the ride, photos and rating from this browser.", cancel: "Cancel", delete: "Delete", done: "Diary deleted.", error: "Could not delete the diary." },
    ko: { title: "일기를 삭제할까요?", body: "이 브라우저에서 라이딩 기록, 사진 및 평점이 삭제돼요.", cancel: "취소", delete: "삭제", done: "일기를 삭제했어요.", error: "일기를 삭제하지 못했어요." },
    zh: { title: "删除这篇日记？", body: "这次骑行记录、照片和评分会从当前浏览器删除。", cancel: "取消", delete: "删除", done: "日记已删除。", error: "未能删除日记。" }
  };
  function diaryDeleteButton(id) {
    return '<button type="button" class="diary-delete" data-delete="' + ie(id) + '" aria-label="' + ie(Re[S()].remove) + '" data-no-translate><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5m4-5v5"/></svg></button>';
  }
  function requestDiaryDeletion(id) {
    const record = findDiary(id);
    const dialog = p("deleteDiaryDialog");
    if (!record || record.sample || dialog.open) return;
    const copy = diaryDeletionCopy[S()];
    dialog.dataset.diaryId = id;
    p("deleteDiaryTitle").textContent = copy.title;
    p("deleteDiaryDescription").textContent = copy.body;
    p("deleteDiaryError").hidden = true;
    p("deleteDiaryCancel").textContent = copy.cancel;
    p("deleteDiaryConfirm").textContent = copy.delete;
    dialog.showModal();
  }
  async function deleteDiary() {
    const dialog = p("deleteDiaryDialog");
    const button = p("deleteDiaryConfirm");
    const id = dialog.dataset.diaryId;
    if (!dialog.open || button.disabled || !id || findDiary(id)?.sample) return;
    const copy = diaryDeletionCopy[S()];
    const cancel = p("deleteDiaryCancel");
    button.disabled = cancel.disabled = true;
    try {
      lt.get(id)?.abort();
      await deleteResearchRecording(id);
      await Rn("readwrite", (store) => store.delete(id));
      dialog.close();
      await gi();
      he(copy.done);
    } catch {
      const error = p("deleteDiaryError");
      error.textContent = copy.error;
      error.hidden = false;
    } finally {
      button.disabled = cancel.disabled = false;
    }
  }
  async function openDiary(id, fromUrl = false) {
    let record = findDiary(id);
    if (!record && fromUrl) {
      try {
        await Qo();
        record = await Rn("readonly", (store) => store.get(id));
      } catch {
      }
    }
    if (!record || !Object.hasOwn(B, record.soul)) {
      if (fromUrl) await gi();
      return;
    }
    if (D === "journal") diaryListPosition = { scroll: window.scrollY, count: ce.records.length };
    showDiary(record);
  }
  async function returnToDiaryList() {
    const { scroll, count } = diaryListPosition;
    await gi();
    while (D === "journal" && ce.records.length < count && ce.hasMore) {
      const loaded = ce.records.length;
      await Ho();
      if (ce.records.length <= loaded) break;
    }
    if (D === "journal") window.scrollTo(0, scroll);
  }
  function journalMarkup() {
    const copy = journalCopy[S()];
    return '<div class="journal"><div class="journal-modes" role="group" aria-label="' + ie(copy.records + " / " + copy.ratings) + '" data-no-translate><span class="journal-mode-track" aria-hidden="true"></span><button type="button" data-journal-mode="records">' + ie(copy.records) + '</button><button type="button" data-journal-mode="ratings">' + ie(copy.ratings) + '</button></div><div id="journalList"><div class="journal-grid" id="journalGrid"></div><div class="journal-grid" id="journalExample"></div></div><div id="journalRatings" hidden></div><p class="small" id="journalStatus" role="status">기억을 불러오는 중…</p><button class="secondary" id="journalMore" data-action="journal-more" hidden>기록 더 보기</button></div>';
  }
  function selectJournalMode(mode) {
    if (!["records", "ratings"].includes(mode)) return;
    journalMode = mode;
    p("journalList").hidden = mode !== "records";
    p("journalRatings").hidden = mode !== "ratings";
    ji();
    for (const button of document.querySelectorAll("[data-journal-mode]")) {
      button.setAttribute("aria-pressed", String(button.dataset.journalMode === mode));
    }
  }
  function paintJournalExtras() {
    const copy = journalCopy[S()];
    const recordedSouls = new Set(ce.records.map((record) => record.soul));
    p("journalExample").innerHTML = diaryExamples.filter((example) => !recordedSouls.has(example.soul)).map(diarySummary).join("");
    p("journalRatings").innerHTML = ce.records.length ? ce.records.map((record) => {
      const diary = kt(record, S());
      const stars = [1, 2, 3, 4, 5].map((score) => '<button type="button" data-ride-rating="' + score + '" aria-pressed="' + (record.rating === score) + '" data-filled="' + (score <= record.rating) + '" aria-label="' + ie(score + " " + copy.stars) + '">★</button>').join("");
      return '<article class="ride-rating" data-no-translate><div class="ride-rating-cover" inert>' + _a(record.soul) + "</div><h2>" + ie(diary.title) + "</h2><small>" + ie(diary.date) + '</small><fieldset data-rating-id="' + ie(record.id) + '"><legend class="sr-only">' + ie(copy.rating + ": " + diary.title) + "</legend>" + stars + '</fieldset><p class="rating-status" role="status"></p></article>';
    }).join("") : '<div class="empty ratings-empty" data-no-translate><h2>' + ie(copy.empty) + "</h2><p>" + ie(copy.emptyBody) + "</p></div>";
  }
  async function rateRide(button) {
    const row = button.closest("[data-rating-id]");
    const record = findDiary(row?.dataset.ratingId);
    const score = Number(button.dataset.rideRating);
    if (!row || row.disabled || !record || record.sample || !Number.isInteger(score) || score < 1 || score > 5) return;
    const copy = journalCopy[S()];
    const status = row.nextElementSibling;
    row.disabled = true;
    try {
      const savedRecord = await Rn("readwrite", (store) => {
        const request = store.get(record.id);
        request.addEventListener("success", () => {
          if (request.result) store.put({ ...request.result, rating: score });
        });
        return request;
      });
      if (!savedRecord) throw new Error("Ride missing");
      record.rating = score;
      const current = findDiary(record.id);
      if (current) current.rating = score;
      const liveRow = Array.from(document.querySelectorAll("[data-rating-id]")).find((field) => field.dataset.ratingId === record.id);
      if (liveRow) {
        for (const star of liveRow.querySelectorAll("[data-ride-rating]")) {
          star.setAttribute("aria-pressed", String(Number(star.dataset.rideRating) === score));
          star.dataset.filled = String(Number(star.dataset.rideRating) <= score);
        }
        liveRow.nextElementSibling.textContent = copy.saved;
      }
    } catch {
      status.textContent = copy.failed;
    } finally {
      row.disabled = false;
    }
  }
  async function Ho() {
    if (D !== "journal" || ce.busy || !ce.hasMore) return;
    const generation = ce.generation;
    const more = p("journalMore");
    const status = p("journalStatus");
    more.disabled = true;
    status.hidden = false;
    status.textContent = "기억을 불러오는 중…";
    try {
      const page = await ce.next();
      if (!page || D !== "journal" || generation !== ce.generation) return;
      document.querySelectorAll(".record-count").forEach((count) => count.textContent = page.total);
      p("journalGrid").insertAdjacentHTML("beforeend", page.records.map(diarySummary).join(""));
      paintJournalExtras();
      if (journalMode === "records") ji();
      status.hidden = true;
      more.hidden = !page.hasMore;
      more.textContent = "기록 더 보기";
    } catch {
      if (D === "journal" && generation === ce.generation) {
        status.textContent = "기록을 불러오지 못했어요. 다시 시도해주세요.";
        more.hidden = false;
        more.textContent = "다시 시도";
      }
    } finally {
      more.disabled = false;
    }
  }
  async function gi(keepSettings = false) {
    openedDiary = null;
    document.title = "우리의 기록 · VELO SOUL";
    pt("journal", journalMarkup(), keepSettings);
    mt("view=journeys");
    selectJournalMode(journalMode);
    const generation = ce.generation;
    await Qo();
    if (D === "journal" && generation === ce.generation) await Ho();
  }
  function fl(i) {
    let e = j?.id === i.dataset.morePhotos ? j : findDiary(i.dataset.morePhotos), t = i.previousElementSibling;
    if (!e || !t?.matches(".post-photos")) return;
    let a = Number(t.dataset.shown) || 0, n = Math.min(a + 8, e.photos.length);
    t.insertAdjacentHTML("beforeend", e.photos.slice(a, n).map((s, o) => Ea(s, e.soul, e.createdAt, a + o)).join("")), t.dataset.shown = n, i.hidden = n >= e.photos.length;
  }
  async function Lo(i) {
    he("여정 카드를 만들고 있어요.");
    try {
      let s = function(w, C) {
        n.font = C + "px sans-serif";
        let R = [];
        for (let z of w.split(`
`)) {
          let re = "";
          for (let q of z) n.measureText(re + q).width > 780 ? (R.push(re), re = q) : re += q;
          R.push(re);
        }
        return R;
      }, e = B[i.soul], t = kt(i, S()), a = document.createElement("canvas");
      a.width = 900;
      let n = a.getContext("2d"), o = s(t.title, 38), r = s(t.body, 25), l = i.note ? s(i.note, 21) : [], c = i.photos.slice(1, 5), h = i.photos.length ? 450 : 240, d = 125 + o.length * 48, u = sn(i, S()), f = u ? Math.round(790 * nn) + 60 : 0;
      if (a.height = d + h + 70 + r.length * 37 + (c.length ? 210 : 0) + (l.length ? 40 + l.length * 32 : 0) + 120 + f, n = a.getContext("2d"), n.fillStyle = "#fcfbf6", n.fillRect(0, 0, a.width, a.height), n.fillStyle = e.color, n.font = "600 20px sans-serif", n.fillText("VELO SOUL / A LITTLE MEMORY", 55, 55), n.fillStyle = "#283b2d", n.font = "600 38px sans-serif", o.forEach((w, C) => n.fillText(w, 55, 110 + C * 48)), n.fillStyle = "#748174", n.font = "18px sans-serif", n.fillText(t.date, 55, d - 20), n.fillStyle = e.tint, n.fillRect(55, d, 790, h), i.photos.length) {
        let w = new Image();
        w.src = i.photos[0], await w.decode();
        let C = Math.max(790 / w.width, h / w.height), R = 790 / C, z = h / C;
        n.drawImage(w, (w.width - R) / 2, (w.height - z) / 2, R, z, 55, d, 790, h);
      } else {
        let w = await js(i.soul);
        w && n.drawImage(w, 330, d, 240, 240);
      }
      let m = d + h + 55;
      n.fillStyle = "#344536", n.font = "25px sans-serif";
      for (let w of r) n.fillText(w, 55, m), m += 37;
      if (c.length) {
        m += 15;
        for (let [w, C] of c.entries()) {
          let R = new Image();
          R.src = C, await R.decode();
          let z = Math.min(R.width, R.height);
          n.drawImage(R, (R.width - z) / 2, (R.height - z) / 2, z, z, 55 + w * 202, m, 184, 184);
        }
        m += 210;
      }
      if (l.length) {
        m += 25, n.font = "21px sans-serif";
        for (let w of l) n.fillText(w, 55, m), m += 32;
      }
      if (n.fillStyle = e.color, n.font = "22px sans-serif", n.fillText("— " + e.en, 55, a.height - f - 48), u) {
        let w = new Image();
        w.src = u.src, await w.decode();
        let C = a.height - f;
        n.fillStyle = "#344536", n.font = "22px sans-serif", n.fillText(ea[S()].title, 55, C + 5), n.drawImage(w, 55, C + 25, 790, Math.round(790 * nn));
      }
      if (H()) {
        await Wt(a.toDataURL("image/png"), `velo-soul-${i.soul}-${i.createdAt}.png`, { share: true }), he("Saved on this device");
        return;
      }
      let g = await new Promise((w) => a.toBlob(w, "image/png"));
      if (!g) throw Error("image");
      let b = URL.createObjectURL(g), F = document.createElement("a");
      F.href = b, F.download = `velo-soul-${i.soul}-${i.createdAt}.png`, F.click(), setTimeout(() => URL.revokeObjectURL(b), 3e4), he("여정 카드 이미지를 저장했어요.");
    } catch {
      he("이미지를 만들지 못했어요. 다시 시도해주세요.");
    }
  }
  async function xn(i) {
    y && !confirm(Fe("아직 저장하지 않은 여정이 있어요. 기록하지 않고 나갈까요?")) || j && !await Ot() || (y = null, j = null, i === "journal" ? gi() : i === "scan" ? _o() : showCompanions());
  }
  document.addEventListener("click", async (i) => {
    let e = i.target.closest("button,a");
    if (e) {
      if (e.dataset.sceneMode) {
        Ue.switch(e.closest(".camera-fullscreen"), e.dataset.sceneMode);
        return;
      }
      if (e.dataset.companionProfile) {
        selectHomeCompanion(e.dataset.companionProfile);
        return;
      }
      if (e.dataset.journalMode) {
        selectJournalMode(e.dataset.journalMode);
        return;
      }
      if (e.dataset.rideRating) {
        void rateRide(e);
        return;
      }
      if (e.dataset.diaryLanguage) {
        translateDiary(e.dataset.diaryLanguage);
        return;
      }
      if (e.dataset.diaryOpen) {
        void openDiary(e.dataset.diaryOpen);
        return;
      }
      if (e.dataset.nav) {
        i.preventDefault();
        if (D === "diary" && e.dataset.nav === "journal") {
          void returnToDiaryList();
          return;
        }
        e.dataset.nav === D || xn(e.dataset.nav);
        return;
      }
      if (e.dataset.meet) {
        i.preventDefault(), di(e.dataset.meet);
        return;
      }
      if (e.dataset.morePhotos) {
        fl(e);
        return;
      }
      if (e.dataset.diaryRetry) {
        let t = j?.id === e.dataset.diaryRetry ? j : findDiary(e.dataset.diaryRetry);
        t && Uo(t, S());
        return;
      }
      if (e.dataset.diaryCopy) {
        let t = e.dataset.diaryCopy, a = j?.id === t ? j : findDiary(t);
        a && pl(a);
        return;
      }
      if (e.dataset.export) {
        let t = findDiary(e.dataset.export);
        t && Lo(t);
        return;
      }
      if (e.hasAttribute("data-confirm-diary-delete")) {
        void deleteDiary();
        return;
      }
      if (e.dataset.delete) {
        requestDiaryDeletion(e.dataset.delete);
        return;
      }
      switch (e.dataset.action) {
        case "companion-pause":
          toggleCameraPause();
          break;
        case "companion-mic":
          toggleCameraMicrophone();
          break;
        case "ride-settings-open":
          p("rideSettings")?.showModal();
          break;
        case "ride-settings-close":
          p("rideSettings")?.close();
          break;
        case "camera-exit":
          await ul();
          break;
        case "ride-text-chat":
          openRideTextChat(); break;
        case "voice-start":
          qt();
          break;
        case "voice-stop":
          ct = false, M?.stop();
          break;
        case "audio-unlock":
          ue.prepare(), Z = true, G?.dynamicLanguage && ze(G.line, G.dynamicLanguage);
          break;
        case "vision-toggle":
          On();
          break;
        case "vision-replay":
          G?.dynamicLanguage && (Z = true, ze(G.line, G.dynamicLanguage));
          break;
        case "chat":
          V.open(P);
          break;
        case "about":
          p("appSettingsDialog").close(), p("infoDialog").showModal();
          break;
        case "scan":
          if (!["home", "scan"].includes(D)) xn("scan");
          break;
        case "encounter":
          qo();
          break;
        case "settings":
          p("appSettingsDialog").showModal();
          break;
        case "settings-close":
          p("appSettingsDialog").close();
          break;
        case "camera-start":
          ["home", "scan"].includes(D) && Pn(), ee === "live" ? (ye = false, ae?.stop(), p("visionToggle") && (p("visionToggle").disabled = true), ve?.stop(), ee = "off", Ue.cameraStatus(), clearTimeout(ci), p("cameraView").classList.remove("live"), p("cameraLabel").textContent = p("cameraView").classList.contains("awakened") ? "CAMERA-FREE PREVIEW" : "CAMERA OFF", p("cameraStatus").textContent = ["home", "scan"].includes(D) ? "" : "카메라를 껐어요.", e.textContent = "카메라 켜기", p("capturePhoto") && (p("capturePhoto").dataset.cameraLive = "false")) : await ve?.start();
          break;
        case "wake":
          Tn();
          break;
        case "replay":
          M?.stop(), G && (Z = true, p("quietButton") && (p("quietButton").textContent = "♪ 목소리 쉬기"), G.dynamicLanguage ? ze(G.line, G.dynamicLanguage) : Ca(G.line, G.key, G.id || P));
          break;
        case "quiet":
          M?.stop(), Z = !Z, e.textContent = Z ? "♪ 목소리 쉬기" : "♪ 목소리 켜기", Z ? G && (G.dynamicLanguage ? ze(G.line, G.dynamicLanguage) : Ca(G.line, G.key)) : (Ce(), hi("조용히 곁에 있을게."));
          break;
        case "gps":
          It();
          break;
        case "ride-camera":
          Fo();
          break;
        case "close-camera":
          ui();
          break;
        case "journal-more":
          Ho();
          break;
        case "capture":
          if ((i.detail === 0 || D !== "camera") && e.closest(".camera-fullscreen")?.dataset.sceneMode === "camera") void hl();
          break;
        case "download-photo":
          cl();
          break;
        case "finish":
          await ul();
          break;
        case "save":
          ml();
          break;
        case "export-draft":
          j.note = p("rideNote").value.slice(0, 2e3), Lo(j);
          break;
      }
    }
  });
  p("infoDialog").querySelector(".dialog-close").onclick = () => p("infoDialog").close();
  document.addEventListener("keydown", (i) => {
    let e = document.querySelector(".camera-settings[open]");
    if (i.key === "Escape" && e) {
      e.open = false, e.querySelector("summary").focus(), i.preventDefault();
      return;
    }
    if (i.key === "Escape" && p("rideCameraModal") && !V.isOpen() && !document.querySelector(".audio-device-dialog[open]") && ui(), i.key === "Tab" && p("rideCameraModal") && !V.isOpen() && !document.querySelector(".audio-device-dialog[open]")) {
      let t = [...p("rideCameraModal").querySelectorAll("button:not(:disabled),select:not(:disabled),summary")].filter((s) => s.getClientRects().length > 0 && !s.closest("[hidden]"));
      if (!t.length) return;
      let a = t[0], n = t.at(-1);
      i.shiftKey && document.activeElement === a ? (i.preventDefault(), n.focus()) : !i.shiftKey && document.activeElement === n && (i.preventDefault(), a.focus());
    }
  });
  function Wo() {
    if (y && ee === "live" && ["camera","ride"].includes(D)) backgroundCameraRide = y.id;
    ct = !!y && D === "ride" && (!!M?.active || ct), M?.stop(), Nn(), ye = false, ae?.stop(), p("visionToggle") && (p("visionToggle").disabled = true), We(), Ce(), ve && (ve.stop(), ee = "off", clearTimeout(ci), p("cameraView")?.classList.remove("live"), p("cameraLabel") && (p("cameraLabel").textContent = "CAMERA PAUSED"), p("cameraStatus") && (p("cameraStatus").textContent = "화면을 떠나 카메라를 껐어요. 다시 켜려면 버튼을 눌러주세요."), p("cameraStart") && (p("cameraStart").disabled = false, p("cameraStart").textContent = "카메라 다시 켜기"), p("capturePhoto") && (p("capturePhoto").dataset.cameraLive = "false")), de !== null && (Rt(), y && (y.speed = null), pe = "paused", je = "화면을 떠나 위치 기록을 멈췄어요. 다시 켜서 이어갈 수 있어요.", Se());
  }
  function Bo() {
    if (document.hidden) return;
    if (ct && y && D === "ride") { ct = false; qt(); }
    const restore = y && backgroundCameraRide === y.id && (D === "camera" || p("rideCameraModal"));
    backgroundCameraRide = null;
    if (restore && ee === "off") ve?.start();
  }
  document.addEventListener("visibilitychange", () => {
    document.hidden ? Wo() : Bo();
  });
  window.addEventListener("pagehide", () => {
    for (let i of lt.values()) i.abort();
    j && Ot(), clearInterval(sl), clearInterval(il), Xa(), Ge.controller?.abort(), ut.dispose(), $o(), He.dispose();
  });
  window.addEventListener("popstate", async () => {
    j && !await Ot() || (y = null, j = null, Vo());
  });
  function Vo() {
    let i = new URLSearchParams(location.search), e = i.get("bike");
    i.get("diary") ? openDiary(i.get("diary"), true) : i.get("view") === "journeys" ? gi() : i.get("view") === "scan" ? _o() : Object.hasOwn(B, e) ? (Eo(e), i.get("view") === "camera" ? qo() : di(e)) : showCompanions();
  }
  ko(); syncSpeechLanguage();
  p("voiceSelect").value = yi();
  p("languageSelect").addEventListener("change", () => queueMicrotask(syncSpeechLanguage));
  p("voiceSelect").addEventListener("change", (i) => {
    let e = M?.active;
    ue.prepare(), jn(i.target.value), !e && !V.isOpen() && ["welcome", "camera"].includes(D) && (Z = true, playLiveIntroduction(true));
  });
  p("languageSelect").addEventListener("change", () => {
    Ge.render(), ut.render(), pi.language(), Ue.language(), Se(), document.querySelectorAll("[data-weather-card]").forEach((e) => e.outerHTML = At(S())), fi();
    let i = p("visionPanel");
    i && (i.outerHTML = Ko()), p("visionToggle") && (p("visionToggle").disabled = ee !== "live"), D === "scan" && refreshScanHistory(), D === "companions" ? showCompanions(p("appSettingsDialog").open) : D === "journal" ? gi(p("appSettingsDialog").open) : D === "diary" && openedDiary && showDiary(openedDiary, p("appSettingsDialog").open);
  });
  var Yo = new at({ audioSession: He, onLevel: (i) => {
    document.querySelectorAll("[data-mic-level]").forEach((e) => {
      e.value = i, e.setAttribute("aria-valuetext", Math.round(i * 100) + "%");
    });
  } }), gl = ua({ input: Yo, Socket: globalThis.WebSocket });
  M = new wt({ onTurn: Po, introduced: mi, getOpening: Ln, onOpening: (i) => {
    showCameraReply(p("cameraCaption"), i);
  }, Recognition: gl, releaseInput: () => Yo.release(), getContext: qn, speak: In, stopSpeech: Ce, onState: kl, onTranscript: (i, e = true) => {
    showCameraTranscript(p("heardText"), i, e);
  }, onReply: (i, playback) => {
    showCameraReply(p("cameraCaption"), i, playback);
    p("rideQuote") && (p("rideQuote").dataset.noTranslate = "", p("rideQuote").textContent = i, p("quoteTitle").textContent = "VOICE · Qwen");
  } });
  document.addEventListener("change", (i) => {
    if (i.target.name === "ride-language") {
      const option = i.target;
      const group = option.closest(".language-options");
      group.style.setProperty("--choice-index", [...group.querySelectorAll("input")].indexOf(option));
      jn(option.value);

    }
  });
  $s({ onPause: Wo, onResume: Bo, onBack: () => {
    let i = document.querySelector("dialog[open]");
    if (i) {
      i.close();
      return;
    }
    if (p("rideCameraModal")) {
      ui();
      return;
    }
    return D !== "home" ? (xn("home"), true) : false;
  }, onURL: (i) => {
    let e = en(i, location.origin);
    e && !y && !j && di(e);
  } });
  Mn = Jn({ memory: dt, getLanguage: S, onForget: (i) => {
    mi.delete(i), M?.soul === i && M.stop(), M && (M.histories[i] = []), V.forget(i), i === P && Oo();
  } });
  p("languageSelect").addEventListener("change", Oo);
  bs({ getLanguage: S });

  function In(i, e, t = P, a = () => {}, speechOptions) {
    if (Ce(), Ma = t, G = { line: i, key: null, id: t, dynamicLanguage: e }, showCameraReply(p("cameraCaption"), i, speechOptions, true), !Z) {
      a("unavailable");
      return;
    }
    ue.speak(i, { language: e, soul: t, ...speechOptions, source: speechOptions?.voiceTurnId ? undefined : Kt(i, t, e), onState: (n, failure) => {
      n === "playing" && (dt.meet(t), Mn?.render()), _e(document, n === "playing" ? "talking" : n === "loading" ? "thinking" : "listening"), document.body.classList.toggle("voice-playing", n === "playing" || n === "loading"), hi({ loading: "목소리를 준비하고 있어요…", playing: e === "zh" ? "正在播放中文语音" : e === "ko" ? "한국어 목소리 재생 중" : "English voice playing", ended: "다시 듣기로 목소리를 들을 수 있어요.", blocked: "소리를 켜려면 듣기 버튼을 눌러주세요.", unavailable: "소리를 재생하지 못했어요. 다시 듣기를 눌러주세요." }[n] || (liveLimitCopy[S()][n] || "") + liveRetryAfter(S(),failure?.retryAfter)), a(n,failure);
    } });
  }
  async function yl(i) {
    if (!y || !i || D !== "ride" || V.isOpen()) return;
    We();
    let t = Sa, a = y.id, n = W;
    Pe = new AbortController();
    let s = Pe, o = setTimeout(() => s.abort(), 3e4), r = p("placeStatus");
    r.textContent = "GPS · " + i.name[S()];
    let l = ds(i, P, n), c = false;
    try {
      let h = await Q("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, signal: s.signal, body: JSON.stringify({ soul: P, language: n, event: { placeId: i.id, source: "gps" }, messages: [{ role: "user", content: "My device reports entering this catalog place area. Say one short in-character line." }] }) });
      if (h.ok) {
        let d = await h.json();
        typeof d.reply == "string" && d.reply.trim() && d.soul === P && (l = d.reply, c = true);
      }
    } catch {
    } finally {
      clearTimeout(o), t === Sa && (Pe = null);
    }
    t !== Sa || !y || y.id !== a || D !== "ride" || (y.placeEvents.push({ placeId: i.id, source: "gps", generated: c, at: Date.now() }), p("rideQuote").dataset.noTranslate = "", p("rideQuote").textContent = "“" + l + "”", p("quoteTitle").textContent = "GPS · " + i.name[S()], r.textContent = "GPS · " + (c ? "Qwen · " : Fe("기본 안내 / AI 사용 불가") + " · ") + i.name[S()], ze(l, n));
  }
  function Ko() {
    let i = nt[S()];
    return `<section class="vision-panel" id="visionPanel" data-no-translate><p class="vision-notice">${i.notice}</p><button class="secondary" id="visionToggle" data-action="vision-toggle" aria-pressed="false" disabled>${i.start}</button><p id="visionStatus" class="small" role="status">${i.off}</p><p id="visionReply" class="vision-reply" aria-live="polite" hidden></p><button class="text-button" id="visionReplay" data-action="vision-replay" hidden>${i.listen}</button></section>`;
  }
  function On(automatic = false) {
    if (!y || !["camera","ride"].includes(D)) return;
    if (automatic && (cameraPaused || !Z || observationOffRide === y.id || ee !== "live" || document.hidden)) return;
    if (ae?.active) {
      if (automatic) return;
      observationOffRide = y.id;
      ae.stop();
      return;
    }
    if (ee !== "live") {
      he(nt[S()].camera);
      return;
    }
    if (!automatic) observationOffRide = null;
    ae ??= new LiveVisionObserver({ probe: createVisionProbe(() => p("cameraVideo")), capture: () => liveCameraFrame(p("cameraVideo")), getContext: () => qn(false).context, canObserve: canDescribeRideScene, onState: (i) => {
      let e = nt[S()];
      p("visionToggle") && (p("visionToggle").textContent = ae?.active ? e.stop : e.start, p("visionToggle").setAttribute("aria-pressed", String(!!ae?.active))), p("visionStatus") && (p("visionStatus").textContent = e[i] || e.failed);
    }, onReply: (i, e) => {
      showCameraReply(p("cameraCaption"), i.reply);
      p("visionReply") && (p("visionReply").hidden = false, p("visionReply").textContent = i.reply, p("visionReplay").hidden = false), y && ((y.visionEvents ?? (y.visionEvents = [])).push({ scene: i.scene, reply: i.reply, at: Date.now() }), p("rideQuote") && (p("rideQuote").dataset.noTranslate = "", p("rideQuote").textContent = "“" + i.reply + "”", p("quoteTitle").textContent = "CAMERA · Qwen")), ze(i.reply, e);
    } });
    ae.start(P, W);
  }
  function qn(i = true) {
    let e = {}, t = dt.context(P);
    t && (e.deviceMemory = t);
    let a = de !== null ? yo(oe, rt) : null;
    a && (e.location = a);
    let n = me.reference();
    n && (e.weatherId = n);
    const snapshot=questionCameraContext({state:ee,code:currentCameraError,paused:document.hidden||cameraPaused||Boolean(y&&observationOffRide===y.id),video:p("cameraVideo"),withImage:i});
    return {...snapshot,context:{...e,...snapshot.context}};
  }
  function vl(i) {
    return `<section class="camera-fullscreen" data-scene-mode="camera">${Jo(i)}</section>`;
  }
  function bl() {
    const copy = Ao[S()];
    const selected = yi();
    const closeIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17"/></svg>';
    return `<dialog class="ride-settings-panel" id="rideSettings" aria-labelledby="rideSettingsTitle">
      <header data-no-translate><h2 id="rideSettingsTitle">${copy.more}</h2><button type="button" class="camera-round" data-action="ride-settings-close" aria-label="${copy.close}">${closeIcon}</button></header>
      <p class="scene-permission-note" data-no-translate>${liveVisionCopy[S()].notice}</p>
      <button id="cameraStart" data-action="camera-start">카메라 켜기</button>
      <button id="visionToggle" data-action="vision-toggle" aria-pressed="false" data-no-translate disabled>${liveVisionCopy[S()].start}</button>
      <span class="small" id="visionStatus" aria-live="polite" data-no-translate></span>
      <span class="sr-only" id="cameraStatus" role="status"></span>
      <button data-action="gps" data-gps-toggle data-no-translate>GPS</button>
      <span class="sr-only" data-gps-status data-no-translate role="status"></span>
      <fieldset class="ride-language" data-no-translate>
        <legend>${copy.language}</legend>
        <div class="language-options" style="--choice-count:4;--choice-index:${Math.max(0, rideLanguages.findIndex(([value]) => value === selected))}">
          ${rideLanguages.map(([value, label]) => `<label><input type="radio" name="ride-language" value="${value}" ${value === selected ? "checked" : ""}><span>${label}</span></label>`).join("")}
        </div>
      </fieldset>
    </dialog>`;
  }
  function Jo(riding) {
    const language = S();
    const copy = Ao[language];
    const photos = riding ? y.photos : ht;
    const holdHint = { en: "Tap to take a photo. Hold to finish the ride.", ko: "누르면 촬영, 길게 누르면 여정을 마쳐요.", zh: "轻按拍照，长按结束骑行。" }[language];
    const photoLabel = { en: "Download latest photo", ko: "최근 사진 저장", zh: "下载最近的照片" }[language];
    return ol(riding ? "ride" : "encounter") + `
    <p class="scene-camera-permission" data-no-translate>${liveVisionCopy[language].notice}</p>
    <div class="camera-top">
      <button class="camera-round" data-action="camera-exit" aria-label="${copy.close}" data-no-translate><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17"/></svg></button>
      <div class="camera-name" data-no-translate><b>${B[P].en}</b></div>
      <button type="button" class="camera-round" data-action="ride-settings-open" aria-haspopup="dialog" aria-label="${copy.more}" data-no-translate><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M5 12h14M5 17h14"/></svg></button>
    </div>
    ${bl()}
    <div class="camera-live-caption" data-no-translate><p id="heardText" class="heard-text" aria-live="off"></p><p id="cameraCaption" role="status" aria-live="polite" aria-atomic="true"></p></div>
    <div class="camera-bottom">
      ${cameraControlMarkup("pause")}
      <div class="camera-capture-controls">
        <button class="camera-photo-preview" id="downloadPhoto" data-action="download-photo" aria-label="${photoLabel}" data-no-translate ${photos.length ? "" : "disabled"}><img id="cameraThumb" alt="" ${photos.length ? 'src="' + ie(photos.at(-1)) + '"' : "hidden"}><span id="cameraPhotoCount">${photos.length}</span></button>
        <button class="camera-shutter" id="capturePhoto" data-action="capture" data-camera-live="false" aria-label="${copy.capture} · ${holdHint}" title="${holdHint}" data-no-translate><span></span></button>
        ${riding ? `<button class="ride-finish" data-action="finish" data-no-translate>${copy.finish}</button>` : ""}
      </div>
      ${cameraControlMarkup("mic")}
    </div><p class="camera-control-status" id="cameraControlStatus" role="status" aria-live="polite" data-no-translate></p>`;
  }
  function ze(i, e, t = P, a = () => {}, speechOptions) {
    return M?.active ? M.announce(i, e, a) : In(i, e, t, a, speechOptions);
  }
  async function _n() {
    try {
      if (!document.hidden && navigator.wakeLock && !Pt) {
        let i = await navigator.wakeLock.request("screen");
        if (document.hidden || !M?.active) {
          await i.release();
          return;
        }
        Pt = i, i.addEventListener("release", () => {
          Pt === i && (Pt = null);
        });
      }
    } catch {
    }
  }
  function Nn() {
    Pt?.release().catch(() => {
    }), Pt = null;
  }
  function kl(i) {
    syncCameraControls();
    _e(document, ["thinking", "transcribing", "synthesizing"].includes(i) ? "thinking" : i === "speaking" ? "talking" : ["listening", "hearing", "quiet"].includes(i) ? "listening" : "rest"), i === "listening" && setTimeout(() => An(), 350), fs(document, S(), !!M?.active, i), document.querySelectorAll(".camera-conversation").forEach((e) => e.dataset.voiceState = i), document.querySelectorAll('[data-action="audio-unlock"]').forEach((e) => e.hidden = !M?.audioIssue), M?.active || Nn();
  }
  function yi() {
    try {
      let i = localStorage.getItem("velo-soul-input-language");
      if (["en", "ko", "zh", "auto"].includes(i)) return i;
    } catch {
    }
    return W;
  }
  function jn(i) {
    W = i === "ko" ? "ko" : "en";
    try {
      localStorage.setItem("velo-soul-input-language", i), localStorage.setItem("velo-soul-voice-language", W);
    } catch {
    }
    p("voiceSelect").value = yi();
    const choices = p("rideSettings")?.querySelectorAll("[name=ride-language]");
    const selected = [...choices || []].findIndex((option) => option.value === i);
    if (selected >= 0) {
      choices[selected].checked = true;
      choices[selected].closest(".language-options").style.setProperty("--choice-index", selected);
    }
    La(), ae?.active && ae.start(P, W);
  }
  function qt() {
    if (ct = false, M?.active) return;
    We(), Ce(), Z = true, La(), ue.prepare();
    let i = yi();
    M.start(P, i), _n();
  }
  function Sl() {
    if (M?.active) {
      M.stop();
      return;
    }
    qt();
  }
  function xl() {
    let i = Xr[S()];
    return '<section class="camera-conversation" data-no-translate data-voice-state="' + (M?.state || "off") + '">' + Ga(S(), !!M?.active, M?.state || "off") + '<button class="audio-retry" data-action="audio-unlock" hidden>' + i.sound + "</button></section>";
  }
  Vo();
  D !== "journal" && setTimeout(Go, 0);
  window.dispatchEvent(new window.Event("velo:ready"));
})();
/*! Bundled license information:

@capacitor/core/dist/index.js:
  (*! Capacitor: https://capacitorjs.com/ - MIT License *)
*/
