---
sidebar_label: Blueprint examples
sidebar_position: 2.3
format: md
---

# Use the Blueprint Examples

The Blueprint pictures in this documentation show real nodes. On the documentation site you can copy them, so you do not have to build them yourself.

## 1. Copy and paste an example

1. Turn on **SteamCore 3** in your project. The nodes come from the plugin.
2. Select **Copy** above the picture. You get the whole example, also when it has several pictures.
3. Open a Blueprint of the kind that is named above the picture, for example a Widget Blueprint.
4. Open its event graph, select an empty place and press **Ctrl+V**.
5. Add what your Blueprint does not have. The site lists it above the picture when you have copied.
6. Select **Compile**.

The examples are made in Unreal Engine 5.9. They have not been tried in other versions.

## 2. Add what is missing

Use the same names as in the example. The nodes find them by name.

| The example uses | What to do |
|---|---|
| A variable | Right-click its node and choose **Create variable**. It gets the right type. Select **Compile**, and give it a value under **Default Value** if it needs one |
| A widget, for example a button or a text | Add it in the Designer, give it the same name and turn on **Is Variable** |
| A component | Add it under **Components** with the same name |
| A function or another event | It is in another picture on the same page. Copy that one into the same Blueprint |
| One of your own Blueprints, for example `WBP_FriendRow` | Make it with the same name directly in the **Content** folder before you paste, and the nodes find it. Or use your own, and choose it in the nodes |
| A map, for example `Arena` | Choose your own map in the node |

## 3. Examples that are a function

The text above the picture says when the example is a function.

- **A function of its own:** select **Functions** in the **My Blueprint** panel and press **Ctrl+V** there, not in the graph.
- **A function that your Blueprint overrides:** choose it under **Functions > Override** first. Paste in the graph that opens, and connect the start node as in the picture.

## 4. When Unreal asks or complains

| You see | What to do |
|---|---|
| **Fix Self Context Function References** | The example calls an event of its own, and Unreal does not know it yet. Keep **Do Nothing** and select **Confirm**. Then choose **File > Refresh All Nodes** |
| `In use pin no longer exists on node` when you compile | Choose **File > Refresh All Nodes** and compile again |
| An event with the name **CustomEvent** | Your graph already has the event, for example **Event Construct**. Connect the pasted nodes to the one that you have, and delete **CustomEvent** |
| Some nodes could not be pasted | They belong to one of your own Blueprints, and it is not in the **Content** folder with that name. Make it and paste again, or add the nodes yourself |
| A node without its class, or a cast that does not work | The example uses one of your own Blueprints. Choose yours in the node, or replace the node |
| Nothing happens | Select an empty place in the graph, and press **Ctrl+V** again. For a function, see section 3 |
