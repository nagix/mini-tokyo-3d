# NotificationModuleInterface

Interface pour un module affiché dans le contrôle de notification de la carte. Il s'agit d'une spécification à modéliser par les implémenteurs : il ne s'agit pas d'une méthode ou d'une classe exportée.

Un plugin affiche sa propre entrée dans le contrôle de notification (une rangée de boutons d'icônes ; en sélectionner un développe son contenu) en définissant [`PluginInterface#notificationModule`](./plugin.md#notificationmodule-notificationmoduleinterface) sur un objet implémentant cette interface.

Les modules de notification personnalisés doivent avoir un `id` unique, et doivent avoir `name`, `iconStyle`, `width` et `height`. Ils doivent implémenter `onAdd` et `refresh`, et peuvent implémenter `onSelect`, `onDeselect` et `onRemove`.

## Propriétés

### **`count`** ([`number`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Number))

Le nombre affiché sur le badge du bouton d'icône du module. N'a de sens que lorsque `visible` est `true` ; si `0` ou non spécifié, aucun badge n'est affiché. Défini par le module lui-même dans `refresh()`.

### **`height`** ([`number`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Number))

La hauteur souhaitée, en pixels, de la zone de contenu du module pendant qu'il est sélectionné. Défini par le module lui-même dans `refresh()`.

### **`iconStyle`** ([`Object`](https://developer.mozilla.org/en-US/docs/Web/API/CSSStyleDeclaration))

Le style en ligne de l'élément icône qui apparaît dans le contrôle de notification. Toutes les propriétés de style contenues dans [CSSStyleDeclaration](https://developer.mozilla.org/docs/Web/API/CSSStyleDeclaration) sont prises en charge.

### **`id`** ([`string`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/String))

Un identifiant de module unique.

### **`name`** ([`string`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/String))

Le libellé affiché à côté du bouton d'icône du module, déjà résolu dans la langue d'affichage actuelle.

### **`visible`** ([`boolean`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Boolean))

Indique si le bouton du module (et donc le contrôle de notification, si aucun autre module n'est visible) est affiché. Défini par le module lui-même dans `refresh()`.

### **`width`** ([`number`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Number))

La largeur, en pixels, de la zone de contenu du module pendant qu'il est sélectionné.

## Membres de l'instance

### **`onAdd(container)`**

Appelée une fois, lorsque le module est enregistré. Cela donne au module la possibilité de construire son propre contenu dans `container`, qui est un élément persistant jamais recréé.

#### Paramètres

**`container`** ([`HTMLElement`](https://developer.mozilla.org/docs/Web/API/HTMLElement)) L'élément dans lequel le module doit rendre son contenu.

---

### **`onDeselect()`**

Méthode facultative appelée lorsque le module cesse d'être celui sélectionné.

---

### **`onRemove()`**

Méthode facultative appelée lorsque le module a été désenregistré, par exemple lorsque le plugin qui l'a enregistré est supprimé de la carte. Cela donne au module la possibilité de nettoyer tout ce qu'il a lui-même mis en place en dehors de `container` dans `onAdd()`, comme des écouteurs d'événements ou des minuteurs.

---

### **`onSelect(deselect)`**

Méthode facultative appelée lorsque le module devient celui sélectionné.

#### Paramètres

**`deselect`** ([`Function`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Function)) Une fonction de rappel que le module peut appeler pour se replier lui-même, par exemple en réponse à un clic sur l'un de ses propres éléments de liste.

---

### **`refresh()`**

Appelée chaque fois que le contrôle de notification se met à jour (soit pour ce module en particulier, soit pour tous). Cela donne au module la possibilité de mettre à jour son propre contenu, ainsi que ses propriétés `height`, `visible` et `count`.
