# NotificationModuleInterface

Interface for a module shown in the map's notification control. This is a specification for implementers to model: it is not an exported method or class.

A plugin shows its own entry in the notification control (a row of icon buttons; selecting one expands its content) by setting [`PluginInterface#notificationModule`](./plugin.md#notificationmodule-notificationmoduleinterface) to an object implementing this interface.

Custom notification modules must have a unique `id`, and must have `name`, `iconStyle`, `width` and `height`. They must implement `onAdd` and `refresh`, and may implement `onSelect`, `onDeselect` and `onRemove`.

## Properties

### **`count`** ([`number`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Number))

The badge count shown on the module's icon button. Only meaningful while `visible` is `true`; if `0` or not specified, no badge is shown. Set by the module itself inside `refresh()`.

### **`height`** ([`number`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Number))

The desired height, in pixels, of the module's content area while it is selected. Set by the module itself inside `refresh()`.

### **`iconStyle`** ([`Object`](https://developer.mozilla.org/en-US/docs/Web/API/CSSStyleDeclaration))

The inline style of the icon element that appears in the notification control. All the style properties contained in the [CSSStyleDeclaration](https://developer.mozilla.org/docs/Web/API/CSSStyleDeclaration) are supported.

### **`id`** ([`string`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/String))

A unique module id.

### **`name`** ([`string`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/String))

The label shown next to the module's icon button, already resolved to the current display language.

### **`visible`** ([`boolean`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Boolean))

Whether the module's button (and thus the notification control, if no other module is visible) is shown. Set by the module itself inside `refresh()`.

### **`width`** ([`number`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Number))

The width, in pixels, of the module's content area while it is selected.

## Instance Members

### **`onAdd(container)`**

Called once, when the module is registered. This gives the module a chance to build its own content into `container`, which is a persistent element that is never recreated.

#### Parameters

**`container`** ([`HTMLElement`](https://developer.mozilla.org/docs/Web/API/HTMLElement)) The element the module should render its content into.

---

### **`onDeselect()`**

Optional method called when the module stops being the selected one.

---

### **`onRemove()`**

Optional method called when the module has been unregistered, such as when the plugin that registered it is removed from the map. This gives the module a chance to clean up anything it set up itself outside `container` in `onAdd()`, such as event listeners or timers.

---

### **`onSelect(deselect)`**

Optional method called when the module becomes the selected one.

#### Parameters

**`deselect`** ([`Function`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Function)) A callback the module can call to collapse itself, e.g. in response to a click on one of its own list items.

---

### **`refresh()`**

Called whenever the notification control refreshes (either for this module specifically, or for all of them). This gives the module a chance to update its own content, and its `height`, `visible` and `count` properties.
