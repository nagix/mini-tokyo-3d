# NotificationModuleInterface

显示在地图通知控件中的模块接口。这是一份供实现者遵循的规范，并不是导出的方法或类。

插件通过将 [`PluginInterface#notificationModule`](./plugin.md#notificationmodule-notificationmoduleinterface) 设置为实现此接口的对象，即可在通知控件（一排图标按钮；选择其中一个会展开显示其内容）中显示自己的条目。

自定义通知模块必须具有唯一的 `id`，以及 `name`、`iconStyle`、`width` 和 `height`。模块必须实现 `onAdd` 和 `refresh`，并可以实现 `onSelect`、`onDeselect` 和 `onRemove`。

## 属性

### **`count`** ([`number`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Number))

模块图标按钮上显示的徽章数字。仅在 `visible` 为 `true` 时有意义；为 `0` 或未指定时不显示徽章。由模块自身在 `refresh()` 中设置。

### **`height`** ([`number`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Number))

模块被选中时其内容区域的期望高度（像素）。由模块自身在 `refresh()` 中设置。

### **`iconStyle`** ([`Object`](https://developer.mozilla.org/en-US/docs/Web/API/CSSStyleDeclaration))

显示在通知控件中的图标元素的内联样式。支持 [CSSStyleDeclaration](https://developer.mozilla.org/docs/Web/API/CSSStyleDeclaration) 中的所有样式属性。

### **`id`** ([`string`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/String))

唯一的模块 ID。

### **`name`** ([`string`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/String))

显示在模块图标按钮旁边的标签，已预先解析为当前显示语言。

### **`visible`** ([`boolean`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Boolean))

是否显示模块的按钮（以及，若没有其他可见模块时，整个通知控件）。由模块自身在 `refresh()` 中设置。

### **`width`** ([`number`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Number))

模块被选中时其内容区域的宽度（像素）。

## 实例成员

### **`onAdd(container)`**

模块注册时调用一次。模块可以借此将自身内容构建到 `container` 中，该元素是持久化的，永远不会被重新创建。

#### 参数

**`container`** ([`HTMLElement`](https://developer.mozilla.org/docs/Web/API/HTMLElement)) 模块应渲染其内容的元素。

---

### **`onDeselect()`**

模块不再是当前选中模块时调用的可选方法。

---

### **`onRemove()`**

模块被注销时（例如注册该模块的插件从地图中移除时）调用的可选方法。模块可以借此清理自己在 `onAdd()` 中于 `container` 之外设置的内容，例如事件监听器或定时器。

---

### **`onSelect(deselect)`**

模块成为当前选中模块时调用的可选方法。

#### 参数

**`deselect`** ([`Function`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Function)) 模块可调用的回调函数，用于折叠自身，例如响应模块自身列表项的点击。

---

### **`refresh()`**

每当通知控件刷新时（针对该模块本身，或针对所有模块）调用。模块可以借此更新自身内容，以及 `height`、`visible` 和 `count` 属性。
