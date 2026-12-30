---
sidebar_label: Installation
sidebar_position: 1
format: md
---

# Install SteamCore 3

Add SteamCore 3 to one project, or to Unreal Engine for all your projects. Do not use both ways at the same time.

- Read [Known Limitations](known-limitations.md) before you decide how to build your game.
- If your project uses SteamCore PRO, follow [Moving from SteamCore PRO](moving-from-steamcore-pro.md). Both plugins cannot be on in the same project.

| You want | Use | Section |
|---|---|---|
| One project, or a game that you will release as Shipping | Install in the project. This is the recommended way | 2 |
| The plugin once for several projects, in Development | Install in the engine | 3 |

## 1. What you need

- Windows and Unreal Engine 5.9 from the Epic Games Launcher.
- Visual Studio 2022 with the workload **Game development with C++**. You need it to package your game, even when your project has only Blueprints. This version of the plugin was built with the MSVC tools 14.44.
- About 5 GB of free disk space. A C++ project needs about 10 GB when you build both the editor and the game.

SteamCore 3 is tested on Windows. On Linux, only a dedicated server has been tested, and Mac is not verified yet. Turn off Unreal's own Steam plugins, also on Mac.

If you got a checksum with the zip file, check the file before you unpack it. Run this in PowerShell, in the folder with the file, and compare the result with the text in the `.sha256` file. Capital letters make no difference.

```powershell
Get-FileHash .\SteamCore3-1.0.0-UE5.9-Win64-Development.zip -Algorithm SHA256
```

## 2. Install in a project

1. Close Unreal Editor and make a backup of your project.
2. Create the folder `Plugins` next to your `.uproject` file, if it does not exist.
3. Unpack the zip file there. The result has to be:

   ```
   YourProject\YourProject.uproject
   YourProject\Plugins\SteamCore3\SteamCore3.uplugin
   ```

   If you get `Plugins\SteamCore3\SteamCore3\SteamCore3.uplugin`, move the inner folder up one step.
4. Open your project.
5. Choose **Edit > Plugins**, find **SteamCore 3**, turn it on and restart the editor.
6. Continue with [Project setup](project-setup.md). It is the next step after the restart, and you find it under **Tools > SteamCore 3 > Project Setup**.

The plugin is off until you turn it on. That is intended: the choice is saved in your `.uproject` file, and Unreal needs it there to include the plugin when it packages a Blueprint project.

In a C++ project, the first build in Visual Studio takes longer than usual, because it compiles the whole plugin. That can take many minutes. Later builds only compile what has changed.

Package with **Platforms > Package Project**: choose **Windows** there and then **Package Project**. The first time takes longer here too, because Unreal compiles the plugin. Unreal writes new files in `Plugins\SteamCore3\Intermediate` and sometimes in `Plugins\SteamCore3\Binaries`. Leave them there.

## 3. Install in the engine

Know the limits first:

- Unreal Engine uses the compiled files in the package as they are. This package has files for the editor and for **Development** games on Windows. **A Shipping game cannot be packaged with the plugin in the engine folder.** Install the plugin in the project for that.
- The compiled files fit Unreal Engine 5.9 from the Epic Games Launcher. An engine that you built from source needs the plugin in the project.
- To package a game, the MSVC tools have to be version 14.44 or later.
- You need permission to write in the engine folder. Under `C:\Program Files` that means an administrator account.

1. Close Unreal Editor.
2. Open the engine's plugin folder. It is usually `C:\Program Files\Epic Games\UE_5.9\Engine\Plugins`. Create the folder `Marketplace` there, if it does not exist.
3. Unpack the zip file in `Marketplace`. The result has to be:

   ```
   UE_5.9\Engine\Plugins\Marketplace\SteamCore3\SteamCore3.uplugin
   ```

4. Open your project.
5. Choose **Edit > Plugins**, find **SteamCore 3**, turn it on and restart the editor. Do this in every project that will use it.
6. Continue with [Project setup](project-setup.md).

Do not replace or change any other file in the engine.

## 4. Update

1. Close every open Unreal Editor.
2. Delete the whole `SteamCore3` folder, `Plugins\SteamCore3` in your project or `Engine\Plugins\Marketplace\SteamCore3`. Do not unpack a new version over an old one.
3. Delete `Binaries` and `Intermediate` in your projects that use the plugin. Unreal makes them again.
4. Unpack the new version, in the same way as when you installed it.

Your settings are in the project's `Config` folder and stay.

After an update of the engine itself, check that the plugin in the engine folder is still there. If the plugin does not start after an engine update, you need a package that is made for that engine version.

## 5. Remove

Remove the plugin's nodes from your Blueprints first. Turn off **SteamCore 3** in **Edit > Plugins** in every project that uses it, close the editor and delete the `SteamCore3` folder.

## 6. When something does not work

| Problem | What to do |
|---|---|
| Packaging stops with "no targets have been found" | Turn on **SteamCore 3** in **Edit > Plugins**, even if it looks on. Then open `Plugins\SteamCore3\SteamCore3.uplugin` in a text editor and check that it has the line `"EnabledByDefault": false,`. If the line is missing, the files do not come from the finished package. Get the package again and install it from the start |
| Packaging says that Visual Studio or a compiler is missing | Install Visual Studio 2022 with **Game development with C++** and start the computer again |
| Errors about a path that is too long | Move the project to a shorter path, such as `C:\Projects\YourProject` |
| Packaging a Shipping game says that the plugin has no precompiled files | The package has no Shipping files. Install the plugin in the project instead |
| Packaging says that the compiler is too old for the precompiled files | Update the MSVC tools in the Visual Studio Installer to 14.44 or later, or install the plugin in the project |
| The plugin is not in the list | Check that `SteamCore3.uplugin` is directly in `Marketplace\SteamCore3` |
| Unreal says that modules are missing or built with a different engine version | Check that you use Unreal Engine 5.9 from the Epic Games Launcher. In a C++ project, build the project in Visual Studio. Otherwise install the package again |
| Two versions of SteamCore 3, or the wrong one is used | Keep one copy: either `Plugins\SteamCore3` in the project or `Engine\Plugins\Marketplace\SteamCore3` |
