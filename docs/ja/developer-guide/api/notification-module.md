# NotificationModuleInterface

マップの通知コントロールに表示されるモジュールのインターフェースです。これは実装者がモデル化するための仕様であり、エクスポートされたメソッドやクラスではありません。

プラグインが通知コントロール（アイコンボタンの並びで、1つを選択すると展開してコンテンツが表示される）に自身の項目を表示するには、[`PluginInterface#notificationModule`](./plugin.md#notificationmodule-notificationmoduleinterface) にこのインターフェースを実装したオブジェクトを設定します。

カスタム通知モジュールは一意の `id` を持ち、`name`、`iconStyle`、`width`、`height` を持つ必要があります。これらのモジュールは `onAdd` と `refresh` を実装する必要があり、`onSelect`、`onDeselect`、`onRemove` を実装することができます。

## プロパティ

### **`count`** ([`number`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Number))

モジュールのアイコンボタンに表示されるバッジの件数です。`visible` が `true` の場合のみ意味を持ち、`0` または未指定の場合はバッジは表示されません。モジュール自身が `refresh()` の中で設定します。

### **`height`** ([`number`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Number))

モジュールが選択されている間のコンテンツ領域の希望の高さ（ピクセル）です。モジュール自身が `refresh()` の中で設定します。

### **`iconStyle`** ([`Object`](https://developer.mozilla.org/en-US/docs/Web/API/CSSStyleDeclaration))

通知コントロールに表示されるアイコン要素のインラインスタイルです。[CSSStyleDeclaration](https://developer.mozilla.org/docs/Web/API/CSSStyleDeclaration) に含まれるすべてのスタイルプロパティに対応しています。

### **`id`** ([`string`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/String))

固有のモジュール ID です。

### **`name`** ([`string`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/String))

モジュールのアイコンボタンの横に表示されるラベルです。現在の表示言語にあらかじめ解決された状態の文字列を指定します。

### **`visible`** ([`boolean`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Boolean))

モジュールのボタン（および、他に表示中のモジュールがない場合は通知コントロール自体）を表示するかどうかです。モジュール自身が `refresh()` の中で設定します。

### **`width`** ([`number`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Number))

モジュールが選択されている間のコンテンツ領域の幅（ピクセル）です。

## インスタンスメンバ

### **`onAdd(container)`**

モジュールが登録されたときに一度だけ呼び出されます。これを利用して、モジュールは `container`（再生成されることのない永続的な要素です）に自身のコンテンツを構築することができます。

#### パラメータ

**`container`** ([`HTMLElement`](https://developer.mozilla.org/docs/Web/API/HTMLElement)) モジュールがコンテンツをレンダリングする要素

---

### **`onDeselect()`**

モジュールの選択状態が解除されたときに呼び出される、任意実装のメソッドです。

---

### **`onRemove()`**

モジュールの登録が解除されたとき（例えば、このモジュールを登録したプラグインがマップから削除されたとき）に呼び出される、任意実装のメソッドです。これを利用して、モジュールは`onAdd()`の中で`container`の外に自身が用意したイベントリスナーやタイマーなどを後片付けすることができます。

---

### **`onSelect(deselect)`**

モジュールが選択されたときに呼び出される、任意実装のメソッドです。

#### パラメータ

**`deselect`** ([`Function`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Function)) モジュール自身を選択解除するためのコールバック関数です。例えば、モジュール内のリスト項目のクリックに応じて呼び出すことができます。

---

### **`refresh()`**

通知コントロールが更新される（特定のモジュールのみ、またはすべてのモジュールが対象になります）たびに呼び出されます。これを利用して、モジュールは自身のコンテンツ、および `height`、`visible`、`count` プロパティを更新することができます。
